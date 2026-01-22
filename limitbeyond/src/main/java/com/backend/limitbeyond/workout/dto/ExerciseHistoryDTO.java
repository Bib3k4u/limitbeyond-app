package com.backend.limitbeyond.workout.dto;

import java.time.LocalDate;
import java.util.List;

public record ExerciseHistoryDTO(
        LocalDate date,
        String workoutName,
        List<WorkoutSetResponseDTO> sets,
        Double totalVolume
) {}
