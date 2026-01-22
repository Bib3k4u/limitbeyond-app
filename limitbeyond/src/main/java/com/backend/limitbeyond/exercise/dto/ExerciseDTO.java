package com.backend.limitbeyond.exercise.dto;

public record ExerciseDTO(
        String exerciseId,
        String name,
        String description,
        String primaryMuscleGroup,
        String secondaryMuscleGroup,
        String category
) {}
