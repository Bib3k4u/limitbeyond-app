package com.backend.limitbeyond.workout.repository;

import com.backend.limitbeyond.workout.entity.WorkoutExercise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface WorkoutExerciseRepository extends JpaRepository<WorkoutExercise, String> {

    List<WorkoutExercise> findByWorkoutWorkoutId(String workoutId);

    List<WorkoutExercise> findByWorkoutUserUserId(String userId);

    List<WorkoutExercise> findByWorkoutWorkoutDate(LocalDate workoutDate);

    List<WorkoutExercise> findByExerciseExerciseId(String exerciseId);

    // Custom query to find WorkoutExercise by userId and workoutDate
    @Query("SELECT we FROM WorkoutExercise we JOIN we.workout w JOIN w.user u WHERE u.userId = :userId AND w.workoutDate = :workoutDate")
    List<WorkoutExercise> findByUserIdAndWorkoutDate(@Param("userId") String userId, @Param("workoutDate") LocalDate workoutDate);

    // Custom query to find WorkoutExercise by exerciseId and workoutDate
    @Query("SELECT we FROM WorkoutExercise we JOIN we.workout w WHERE we.exercise.exerciseId = :exerciseId AND w.workoutDate = :workoutDate")
    List<WorkoutExercise> findByExerciseIdAndWorkoutDate(@Param("exerciseId") String exerciseId, @Param("workoutDate") LocalDate workoutDate);

    // Custom query to find WorkoutExercise by exerciseId and workoutDate range
    @Query("SELECT we FROM WorkoutExercise we JOIN we.workout w WHERE we.exercise.exerciseId = :exerciseId AND w.workoutDate BETWEEN :startDate AND :endDate")
    List<WorkoutExercise> findByExerciseIdAndWorkoutDateBetween(@Param("exerciseId") String exerciseId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
