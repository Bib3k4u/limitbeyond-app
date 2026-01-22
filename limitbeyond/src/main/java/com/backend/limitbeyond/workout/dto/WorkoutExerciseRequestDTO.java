package com.backend.limitbeyond.workout.dto;

import java.util.List;

public record WorkoutExerciseRequestDTO(
        String exerciseId,
        List<WorkoutSetRequestDTO> sets,
        Boolean isCompleted
) {}
