package com.backend.limitbeyond.workout.repository;

import com.backend.limitbeyond.workout.entity.Workout;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface WorkoutRepository extends JpaRepository<Workout, String> {
    List<Workout> findByUserUserId(String userId);
    List<Workout> findByWorkoutDate(LocalDate workoutDate);
    List<Workout> findByUserUserIdAndWorkoutDate(String userId, LocalDate workoutDate);
}
