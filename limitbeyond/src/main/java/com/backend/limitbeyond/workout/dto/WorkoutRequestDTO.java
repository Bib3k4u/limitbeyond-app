package com.backend.limitbeyond.workout.dto;

import java.time.LocalDate;
import java.util.List;

public record WorkoutRequestDTO(
        String workoutName,
        LocalDate workoutDate,
        List<WorkoutExerciseRequestDTO> exercises
) {}

