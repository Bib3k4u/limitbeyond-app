package com.backend.limitbeyond.workout.entity;

import jakarta.persistence.*;
import com.backend.limitbeyond.exercise.entity.Exercise;

import java.util.List;

@Entity
@Table(name = "workout_exercises")
public class WorkoutExercise {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "workout_exercise_id", updatable = false, nullable = false)
    private String workoutExerciseId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workout_id", nullable = false)
    private Workout workout;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exercise_id", nullable = false)
    private Exercise exercise;

    // Relationship to sets - this is NOT a database column, just a Java relationship
    // Sets are stored in workout_sets table with workout_exercise_id as foreign key
    @OneToMany(mappedBy = "workoutExercise", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<WorkoutSet> sets;

    @Column(name = "is_completed", nullable = false)
    private Boolean isCompleted;

    // Constructors, Getters, and Setters
    public WorkoutExercise() {
        this.isCompleted = false;
    }

    // Getters and Setters
    public String getWorkoutExerciseId() {
        return workoutExerciseId;
    }

    public void setWorkoutExerciseId(String workoutExerciseId) {
        this.workoutExerciseId = workoutExerciseId;
    }

    public Workout getWorkout() {
        return workout;
    }

    public void setWorkout(Workout workout) {
        this.workout = workout;
    }

    public Exercise getExercise() {
        return exercise;
    }

    public void setExercise(Exercise exercise) {
        this.exercise = exercise;
    }

    public List<WorkoutSet> getSets() {
        return sets;
    }

    public void setSets(List<WorkoutSet> sets) {
        this.sets = sets;
    }

    public Boolean getIsCompleted() {
        return isCompleted;
    }

    public void setIsCompleted(Boolean isCompleted) {
        this.isCompleted = isCompleted;
    }

    // Helper method to calculate total volume
    public Double getTotalVolume() {
        if (sets == null || sets.isEmpty()) {
            return 0.0;
        }
        return sets.stream()
                .mapToDouble(WorkoutSet::getVolume)
                .sum();
    }
}
