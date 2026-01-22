package com.backend.limitbeyond.workout.dto;

import java.time.LocalDate;
import java.util.List;

public record WorkoutResponseDTO(
        String workoutId,
        String workoutName,
        LocalDate workoutDate,
        String userId,
        List<WorkoutExerciseResponseDTO> exercises,
        Boolean isCheckIn
) {}

