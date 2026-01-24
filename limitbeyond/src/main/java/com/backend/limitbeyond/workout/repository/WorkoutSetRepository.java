package com.backend.limitbeyond.workout.repository;

import com.backend.limitbeyond.workout.entity.WorkoutSet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface WorkoutSetRepository extends JpaRepository<WorkoutSet, String> {
    List<WorkoutSet> findByWorkoutExerciseWorkoutExerciseId(String workoutExerciseId);

    List<WorkoutSet> findByWorkoutExerciseWorkoutExerciseIdIn(List<String> workoutExerciseIds);

    @Modifying
    @Query("DELETE FROM WorkoutSet ws WHERE ws.workoutExercise.workoutExerciseId = :workoutExerciseId")
    void deleteByWorkoutExerciseId(@Param("workoutExerciseId") String workoutExerciseId);
}
