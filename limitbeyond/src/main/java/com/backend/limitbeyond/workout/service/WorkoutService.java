package com.backend.limitbeyond.workout.service;

import com.backend.limitbeyond.exercise.entity.Exercise;
import com.backend.limitbeyond.exercise.repository.ExerciseRepository;
import com.backend.limitbeyond.user.entity.User;
import com.backend.limitbeyond.user.repository.UserRepository;
import com.backend.limitbeyond.workout.dto.*;
import com.backend.limitbeyond.workout.entity.Workout;
import com.backend.limitbeyond.workout.entity.WorkoutExercise;
import com.backend.limitbeyond.workout.entity.WorkoutSet;
import com.backend.limitbeyond.workout.repository.WorkoutExerciseRepository;
import com.backend.limitbeyond.workout.repository.WorkoutRepository;
import com.backend.limitbeyond.workout.repository.WorkoutSetRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class WorkoutService {

    private final WorkoutRepository workoutRepository;
    private final WorkoutExerciseRepository workoutExerciseRepository;
    private final WorkoutSetRepository workoutSetRepository;
    private final UserRepository userRepository;
    private final ExerciseRepository exerciseRepository;

    public WorkoutService(
            WorkoutRepository workoutRepository,
            WorkoutExerciseRepository workoutExerciseRepository,
            WorkoutSetRepository workoutSetRepository,
            UserRepository userRepository,
            ExerciseRepository exerciseRepository) {
        this.workoutRepository = workoutRepository;
        this.workoutExerciseRepository = workoutExerciseRepository;
        this.workoutSetRepository = workoutSetRepository;
        this.userRepository = userRepository;
        this.exerciseRepository = exerciseRepository;
    }

    private User getCurrentUser() {
        String email = getEmailFromSecurityContext();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private String getEmailFromSecurityContext() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null) {
                throw new RuntimeException("No authentication found in security context");
            }

            Object principal = authentication.getPrincipal();
            if (principal == null) {
                throw new RuntimeException("Principal is null");
            }

            if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
                String email = ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername();
                if (email == null || email.trim().isEmpty()) {
                    throw new RuntimeException("Email extracted from UserDetails is empty");
                }
                return email;
            } else {
                String email = principal.toString();
                if (email == null || email.trim().isEmpty()) {
                    throw new RuntimeException("Email extracted from principal toString is empty");
                }
                return email;
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to extract email from security context: " + e.getMessage(), e);
        }
    }

    public WorkoutResponseDTO createWorkout(WorkoutRequestDTO request) {
        User user = getCurrentUser();

        // Create workout
        Workout workout = new Workout();
        workout.setWorkoutName(request.workoutName());
        workout.setWorkoutDate(request.workoutDate() != null ? request.workoutDate() : LocalDate.now());
        workout.setUser(user);
        Workout savedWorkout = workoutRepository.save(workout);

        // Batch load all exercises at once
        Set<String> exerciseIds = request.exercises().stream()
                .map(WorkoutExerciseRequestDTO::exerciseId)
                .collect(Collectors.toSet());

        Map<String, Exercise> exerciseMap = exerciseRepository.findAllById(exerciseIds)
                .stream()
                .collect(Collectors.toMap(Exercise::getExerciseId, ex -> ex));

        // Create workout exercises and sets in batch
        List<WorkoutExercise> workoutExercises = new ArrayList<>();
        List<WorkoutSet> allSets = new ArrayList<>();

        for (WorkoutExerciseRequestDTO exerciseRequest : request.exercises()) {
            Exercise exercise = exerciseMap.get(exerciseRequest.exerciseId());
            if (exercise == null) {
                throw new RuntimeException("Exercise not found: " + exerciseRequest.exerciseId());
            }

            WorkoutExercise workoutExercise = new WorkoutExercise();
            workoutExercise.setWorkout(savedWorkout);
            workoutExercise.setExercise(exercise);
            workoutExercise.setIsCompleted(exerciseRequest.isCompleted() != null && exerciseRequest.isCompleted());
            workoutExercises.add(workoutExercise);
        }

        // Save all exercises in batch
        List<WorkoutExercise> savedExercises = workoutExerciseRepository.saveAll(workoutExercises);

        // Create sets for each exercise
        for (int i = 0; i < savedExercises.size(); i++) {
            WorkoutExercise savedExercise = savedExercises.get(i);
            WorkoutExerciseRequestDTO exerciseRequest = request.exercises().get(i);

            if (exerciseRequest.sets() != null && !exerciseRequest.sets().isEmpty()) {
                int setNumber = 1;
                for (WorkoutSetRequestDTO setRequest : exerciseRequest.sets()) {
                    WorkoutSet workoutSet = new WorkoutSet();
                    workoutSet.setWorkoutExercise(savedExercise);
                    workoutSet.setSetNumber(setRequest.setNumber() != null ? setRequest.setNumber() : setNumber);
                    workoutSet.setReps(setRequest.reps());
                    workoutSet.setWeightLifted(setRequest.weightLifted());
                    allSets.add(workoutSet);
                    setNumber++;
                }
            }
        }

        // Save all sets in batch
        if (!allSets.isEmpty()) {
            workoutSetRepository.saveAll(allSets);
        }

        return convertToDTO(savedWorkout);
    }

    public WorkoutResponseDTO updateWorkout(String workoutId, WorkoutRequestDTO request) {
        User user = getCurrentUser();

        Workout workout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout not found"));

        if (!workout.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized: You can only update your own workouts");
        }

        // Update workout basic info
        workout.setWorkoutName(request.workoutName());
        if (request.workoutDate() != null) {
            workout.setWorkoutDate(request.workoutDate());
        }
        Workout savedWorkout = workoutRepository.save(workout);

        // Delete existing exercises and sets
        List<WorkoutExercise> existingExercises = workoutExerciseRepository.findByWorkoutWorkoutId(workoutId);
        for (WorkoutExercise exercise : existingExercises) {
            workoutSetRepository.deleteByWorkoutExerciseId(exercise.getWorkoutExerciseId());
        }
        workoutExerciseRepository.deleteAll(existingExercises);

        // Create new exercises and sets (same logic as create)
        Set<String> exerciseIds = request.exercises().stream()
                .map(WorkoutExerciseRequestDTO::exerciseId)
                .collect(Collectors.toSet());

        Map<String, Exercise> exerciseMap = exerciseRepository.findAllById(exerciseIds)
                .stream()
                .collect(Collectors.toMap(Exercise::getExerciseId, ex -> ex));

        List<WorkoutExercise> workoutExercises = new ArrayList<>();
        List<WorkoutSet> allSets = new ArrayList<>();

        for (WorkoutExerciseRequestDTO exerciseRequest : request.exercises()) {
            Exercise exercise = exerciseMap.get(exerciseRequest.exerciseId());
            if (exercise == null) {
                throw new RuntimeException("Exercise not found: " + exerciseRequest.exerciseId());
            }

            WorkoutExercise workoutExercise = new WorkoutExercise();
            workoutExercise.setWorkout(savedWorkout);
            workoutExercise.setExercise(exercise);
            workoutExercise.setIsCompleted(exerciseRequest.isCompleted() != null && exerciseRequest.isCompleted());
            workoutExercises.add(workoutExercise);
        }

        List<WorkoutExercise> savedExercises = workoutExerciseRepository.saveAll(workoutExercises);

        for (int i = 0; i < savedExercises.size(); i++) {
            WorkoutExercise savedExercise = savedExercises.get(i);
            WorkoutExerciseRequestDTO exerciseRequest = request.exercises().get(i);

            if (exerciseRequest.sets() != null && !exerciseRequest.sets().isEmpty()) {
                int setNumber = 1;
                for (WorkoutSetRequestDTO setRequest : exerciseRequest.sets()) {
                    WorkoutSet workoutSet = new WorkoutSet();
                    workoutSet.setWorkoutExercise(savedExercise);
                    workoutSet.setSetNumber(setRequest.setNumber() != null ? setRequest.setNumber() : setNumber);
                    workoutSet.setReps(setRequest.reps());
                    workoutSet.setWeightLifted(setRequest.weightLifted());
                    allSets.add(workoutSet);
                    setNumber++;
                }
            }
        }

        if (!allSets.isEmpty()) {
            workoutSetRepository.saveAll(allSets);
        }

        return convertToDTO(savedWorkout);
    }

    public List<WorkoutResponseDTO> getAllWorkouts() {
        User user = getCurrentUser();
        List<Workout> workouts = workoutRepository.findByUserUserId(user.getUserId());
        return workouts.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public WorkoutResponseDTO getWorkoutById(String workoutId) {
        User user = getCurrentUser();
        Workout workout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout not found"));

        if (!workout.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized: You can only view your own workouts");
        }

        return convertToDTO(workout);
    }

    public void deleteWorkout(String workoutId) {
        User user = getCurrentUser();
        Workout workout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout not found"));

        if (!workout.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized: You can only delete your own workouts");
        }

        // Delete sets first
        List<WorkoutExercise> exercises = workoutExerciseRepository.findByWorkoutWorkoutId(workoutId);
        for (WorkoutExercise exercise : exercises) {
            workoutSetRepository.deleteByWorkoutExerciseId(exercise.getWorkoutExerciseId());
        }

        // Delete exercises
        workoutExerciseRepository.deleteAll(exercises);

        // Delete workout
        workoutRepository.delete(workout);
    }

    public WorkoutRequestDTO copyWorkout(String workoutId, LocalDate newDate) {
        User user = getCurrentUser();
        Workout workout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout not found"));

        if (!workout.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized: You can only copy your own workouts");
        }

        // Get all exercises and sets for the workout
        List<WorkoutExercise> exercises = workoutExerciseRepository.findByWorkoutWorkoutId(workoutId);

        List<WorkoutExerciseRequestDTO> exerciseDTOs = exercises.stream()
                .map(ex -> {
                    List<WorkoutSet> sets = workoutSetRepository
                            .findByWorkoutExerciseWorkoutExerciseId(ex.getWorkoutExerciseId());
                    List<WorkoutSetRequestDTO> setDTOs = sets.stream()
                            .sorted(Comparator.comparing(WorkoutSet::getSetNumber))
                            .map(s -> new WorkoutSetRequestDTO(
                                    s.getSetNumber(),
                                    s.getReps(),
                                    s.getWeightLifted()))
                            .collect(Collectors.toList());

                    return new WorkoutExerciseRequestDTO(
                            ex.getExercise().getExerciseId(),
                            setDTOs,
                            false // Reset isCompleted to false for the copy
                    );
                })
                .collect(Collectors.toList());

        // Use new date if provided, otherwise use today
        LocalDate workoutDate = newDate != null ? newDate : LocalDate.now();

        return new WorkoutRequestDTO(
                workout.getWorkoutName() + " (Copy)",
                workoutDate,
                exerciseDTOs);
    }

    public List<ExerciseHistoryDTO> getExerciseHistory(String exerciseId, LocalDate startDate, LocalDate endDate) {
        User user = getCurrentUser();

        // Optimized query: fetch all data in fewer queries
        List<WorkoutExercise> exercises = workoutExerciseRepository
                .findByExerciseIdAndWorkoutDateBetween(exerciseId, startDate, endDate);

        // Filter by user
        exercises = exercises.stream()
                .filter(we -> we.getWorkout().getUser().getUserId().equals(user.getUserId()))
                .collect(Collectors.toList());

        if (exercises.isEmpty()) {
            return Collections.emptyList();
        }

        // Batch load all sets at once instead of N+1 queries
        List<String> workoutExerciseIds = exercises.stream()
                .map(WorkoutExercise::getWorkoutExerciseId)
                .collect(Collectors.toList());

        Map<String, List<WorkoutSet>> setsMap = workoutSetRepository
                .findByWorkoutExerciseWorkoutExerciseIdIn(workoutExerciseIds)
                .stream()
                .collect(Collectors.groupingBy(ws -> ws.getWorkoutExercise().getWorkoutExerciseId()));

        return exercises.stream()
                .map(ex -> {
                    List<WorkoutSet> sets = setsMap.getOrDefault(ex.getWorkoutExerciseId(), Collections.emptyList());
                    return new ExerciseHistoryDTO(
                            ex.getWorkout().getWorkoutDate(),
                            ex.getWorkout().getWorkoutName(),
                            sets.stream()
                                    .map(s -> new WorkoutSetResponseDTO(
                                            s.getWorkoutSetId(),
                                            s.getSetNumber(),
                                            s.getReps(),
                                            s.getWeightLifted(),
                                            s.getVolume()))
                                    .collect(Collectors.toList()),
                            ex.getTotalVolume());
                })
                .sorted(Comparator.comparing(ExerciseHistoryDTO::date))
                .collect(Collectors.toList());
    }

    private WorkoutResponseDTO convertToDTO(Workout workout) {
        List<WorkoutExercise> exercises = workoutExerciseRepository.findByWorkoutWorkoutId(workout.getWorkoutId());

        List<WorkoutExerciseResponseDTO> exerciseDTOs = exercises.stream()
                .map(ex -> {
                    List<WorkoutSet> sets = workoutSetRepository
                            .findByWorkoutExerciseWorkoutExerciseId(ex.getWorkoutExerciseId());
                    List<WorkoutSetResponseDTO> setDTOs = sets.stream()
                            .sorted(Comparator.comparing(WorkoutSet::getSetNumber))
                            .map(s -> new WorkoutSetResponseDTO(
                                    s.getWorkoutSetId(),
                                    s.getSetNumber(),
                                    s.getReps(),
                                    s.getWeightLifted(),
                                    s.getVolume()))
                            .collect(Collectors.toList());

                    return new WorkoutExerciseResponseDTO(
                            ex.getExercise().getExerciseId(),
                            ex.getExercise().getName(),
                            setDTOs,
                            ex.getTotalVolume(),
                            ex.getIsCompleted());
                })
                .collect(Collectors.toList());

        boolean isCheckIn = exercises.stream().anyMatch(WorkoutExercise::getIsCompleted);

        return new WorkoutResponseDTO(
                workout.getWorkoutId(),
                workout.getWorkoutName(),
                workout.getWorkoutDate(),
                workout.getUser().getUserId(),
                exerciseDTOs,
                isCheckIn);
    }
}
