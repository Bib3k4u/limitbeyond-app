package com.backend.limitbeyond.workout.dto;

import java.util.List;

public record WorkoutExerciseResponseDTO(
        String exerciseId,
        String exerciseName,
        List<WorkoutSetResponseDTO> sets,
        Double totalVolume,
        Boolean isCompleted
) {}
