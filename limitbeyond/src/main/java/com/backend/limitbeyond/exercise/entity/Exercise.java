package com.backend.limitbeyond.exercise.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "exercises")
public class Exercise {

    @Id
    @Column(name = "exercise_id", updatable = false, nullable = false)
    private String exerciseId;

    @Column(nullable = false)
    private String name;

    @Column(length = 500)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "primary_muscle_group_id", nullable = false)
    private MuscleGroup primaryMuscleGroup;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "secondary_muscle_group_id")
    private MuscleGroup secondaryMuscleGroup;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private ExerciseCategory category;

    // Constructors
    public Exercise() {
        this.exerciseId = UUID.randomUUID().toString(); // hash-like ID
    }

    // Getters & Setters
    public String getExerciseId() {
        return exerciseId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public MuscleGroup getPrimaryMuscleGroup() {
        return primaryMuscleGroup;
    }

    public void setPrimaryMuscleGroup(MuscleGroup primaryMuscleGroup) {
        this.primaryMuscleGroup = primaryMuscleGroup;
    }

    public MuscleGroup getSecondaryMuscleGroup() {
        return secondaryMuscleGroup;
    }

    public void setSecondaryMuscleGroup(MuscleGroup secondaryMuscleGroup) {
        this.secondaryMuscleGroup = secondaryMuscleGroup;
    }

    public ExerciseCategory getCategory() {
        return category;
    }

    public void setCategory(ExerciseCategory category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
