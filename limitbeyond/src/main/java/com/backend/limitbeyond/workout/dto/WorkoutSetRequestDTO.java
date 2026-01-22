package com.backend.limitbeyond.workout.dto;

public record WorkoutSetRequestDTO(
        Integer setNumber,
        Integer reps,
        Double weightLifted
) {}
