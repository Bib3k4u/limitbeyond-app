package com.backend.limitbeyond.exercise.service;

import com.backend.limitbeyond.exercise.dto.ExerciseDTO;
import com.backend.limitbeyond.exercise.entity.Exercise;
import com.backend.limitbeyond.exercise.entity.ExerciseCategory;
import com.backend.limitbeyond.exercise.entity.MuscleGroup;
import com.backend.limitbeyond.exercise.repository.ExerciseCategoryRepository;
import com.backend.limitbeyond.exercise.repository.ExerciseRepository;
import com.backend.limitbeyond.exercise.repository.MuscleGroupRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

@Service
public class ExerciseService {

    private final ExerciseRepository exerciseRepository;
    private final MuscleGroupRepository muscleGroupRepository;
    private final ExerciseCategoryRepository categoryRepository;

    public ExerciseService(
            ExerciseRepository exerciseRepository,
            MuscleGroupRepository muscleGroupRepository,
            ExerciseCategoryRepository categoryRepository) {
        this.exerciseRepository = exerciseRepository;
        this.muscleGroupRepository = muscleGroupRepository;
        this.categoryRepository = categoryRepository;
    }

    public ExerciseDTO createExercise(
            String name,
            String description,
            Long primaryMuscleGroupId,
            Long secondaryMuscleGroupId,
            Long categoryId) {

        MuscleGroup primary = muscleGroupRepository.findById(primaryMuscleGroupId)
                .orElseThrow(() -> new RuntimeException("Primary muscle group not found"));

        MuscleGroup secondary = null;
        if (secondaryMuscleGroupId != null) {
            secondary = muscleGroupRepository.findById(secondaryMuscleGroupId)
                    .orElseThrow(() -> new RuntimeException("Secondary muscle group not found"));
        }

        ExerciseCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Exercise exercise = new Exercise();
        exercise.setName(name);
        exercise.setDescription(description);
        exercise.setPrimaryMuscleGroup(primary);
        exercise.setSecondaryMuscleGroup(secondary);
        exercise.setCategory(category);

        Exercise savedExercise = exerciseRepository.save(exercise);
        return toDTO(savedExercise);
    }

    public Page<ExerciseDTO> getExercises(
            String name,
            String category,
            String muscleGroup,
            Pageable pageable) {

        Specification<Exercise> spec = Specification.where((root, query, cb) -> cb.conjunction());

        if (name != null) {
            spec = spec.and((root, query, cb) ->
                    cb.like(cb.lower(root.get("name")), "%" + name.toLowerCase() + "%"));
        }
        if (category != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.join("category").get("name"), category));
        }
        if (muscleGroup != null) {
            spec = spec.and((root, query, cb) ->
                    cb.or(
                            cb.equal(root.join("primaryMuscleGroup").get("name"), muscleGroup),
                            cb.equal(root.join("secondaryMuscleGroup").get("name"), muscleGroup)
                    )
            );
        }

        return exerciseRepository.findAll(spec, pageable).map(this::toDTO);
    }

    private ExerciseDTO toDTO(Exercise exercise) {
        return new ExerciseDTO(
                exercise.getExerciseId(),
                exercise.getName(),
                exercise.getDescription(),
                exercise.getPrimaryMuscleGroup().getName(),
                exercise.getSecondaryMuscleGroup() != null ?
                        exercise.getSecondaryMuscleGroup().getName() : null,
                exercise.getCategory().getName()
        );
    }
}
