package com.backend.limitbeyond.exercise.repository;

import com.backend.limitbeyond.exercise.entity.ExerciseCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ExerciseCategoryRepository extends JpaRepository<ExerciseCategory, Long> {
    Optional<ExerciseCategory> findByName(String name);

}

