package com.backend.limitbeyond.workout.controller;

import com.backend.limitbeyond.workout.dto.*;
import com.backend.limitbeyond.workout.service.WorkoutService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/workouts")
public class WorkoutController {

    private final WorkoutService workoutService;

    public WorkoutController(WorkoutService workoutService) {
        this.workoutService = workoutService;
    }

    @PostMapping
    public ResponseEntity<?> createWorkout(@Valid @RequestBody WorkoutRequestDTO workoutRequestDTO) {
        try {
            WorkoutResponseDTO response = workoutService.createWorkout(workoutRequestDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @PutMapping("/{workoutId}")
    public ResponseEntity<?> updateWorkout(
            @PathVariable String workoutId,
            @Valid @RequestBody WorkoutRequestDTO workoutRequestDTO) {
        try {
            WorkoutResponseDTO response = workoutService.updateWorkout(workoutId, workoutRequestDTO);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<WorkoutResponseDTO>> getAllWorkouts() {
        List<WorkoutResponseDTO> workouts = workoutService.getAllWorkouts();
        return ResponseEntity.ok(workouts);
    }

    @GetMapping("/{workoutId}")
    public ResponseEntity<?> getWorkoutById(@PathVariable String workoutId) {
        try {
            WorkoutResponseDTO workout = workoutService.getWorkoutById(workoutId);
            return ResponseEntity.ok(workout);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/{workoutId}")
    public ResponseEntity<?> deleteWorkout(@PathVariable String workoutId) {
        try {
            workoutService.deleteWorkout(workoutId);
            return ResponseEntity.ok(new MessageResponse("Workout deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @PostMapping("/{workoutId}/copy")
    public ResponseEntity<?> copyWorkout(
            @PathVariable String workoutId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        try {
            WorkoutRequestDTO copiedWorkout = workoutService.copyWorkout(workoutId, date);
            return ResponseEntity.ok(copiedWorkout);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping("/exercises/{exerciseId}/history")
    public ResponseEntity<List<ExerciseHistoryDTO>> getExerciseHistory(
            @PathVariable String exerciseId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        if (startDate == null) {
            startDate = LocalDate.now().minusMonths(3); // Default to last 3 months
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        List<ExerciseHistoryDTO> history = workoutService.getExerciseHistory(exerciseId, startDate, endDate);
        return ResponseEntity.ok(history);
    }

    // Inner classes for error and message responses
    public static class ErrorResponse {
        private String message;

        public ErrorResponse(String message) {
            this.message = message;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }
    }

    public static class MessageResponse {
        private String message;

        public MessageResponse(String message) {
            this.message = message;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }
    }
}
