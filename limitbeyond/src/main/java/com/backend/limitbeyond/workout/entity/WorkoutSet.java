package com.backend.limitbeyond.workout.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "workout_sets")
public class WorkoutSet {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "workout_set_id", updatable = false, nullable = false)
    private String workoutSetId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workout_exercise_id", nullable = false)
    private WorkoutExercise workoutExercise;

    @Column(nullable = false)
    private Integer setNumber; // 1, 2, 3, etc.

    @Column(nullable = false)
    private Integer reps;

    @Column(name = "weight_lifted", nullable = false)
    private Double weightLifted; // in kg

    @Column(nullable = false)
    private Double volume; // calculated as reps * weightLifted

    // Constructors, Getters, and Setters
    public WorkoutSet() {
    }

    // Calculate volume before saving
    @PrePersist
    @PreUpdate
    private void calculateVolume() {
        if (this.reps != null && this.weightLifted != null) {
            this.volume = this.reps * this.weightLifted;
        }
    }

    public String getWorkoutSetId() {
        return workoutSetId;
    }

    public void setWorkoutSetId(String workoutSetId) {
        this.workoutSetId = workoutSetId;
    }

    public WorkoutExercise getWorkoutExercise() {
        return workoutExercise;
    }

    public void setWorkoutExercise(WorkoutExercise workoutExercise) {
        this.workoutExercise = workoutExercise;
    }

    public Integer getSetNumber() {
        return setNumber;
    }

    public void setSetNumber(Integer setNumber) {
        this.setNumber = setNumber;
    }

    public Integer getReps() {
        return reps;
    }

    public void setReps(Integer reps) {
        this.reps = reps;
    }

    public Double getWeightLifted() {
        return weightLifted;
    }

    public void setWeightLifted(Double weightLifted) {
        this.weightLifted = weightLifted;
    }

    public Double getVolume() {
        return volume;
    }

    public void setVolume(Double volume) {
        this.volume = volume;
    }
}
