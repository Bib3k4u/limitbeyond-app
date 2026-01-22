package com.backend.limitbeyond.workout.dto;

public record WorkoutSetResponseDTO(
        String workoutSetId,
        Integer setNumber,
        Integer reps,
        Double weightLifted,
        Double volume
) {}
