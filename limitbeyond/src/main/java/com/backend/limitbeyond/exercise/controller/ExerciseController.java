package com.backend.limitbeyond.exercise.controller;

import com.backend.limitbeyond.exercise.dto.ExerciseDTO;
import com.backend.limitbeyond.exercise.service.ExerciseService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/exercises")
public class ExerciseController {

    private final ExerciseService exerciseService;

    public ExerciseController(ExerciseService exerciseService) {
        this.exerciseService = exerciseService;
    }

    @PostMapping
    public ResponseEntity<ExerciseDTO> createExercise(
            @RequestParam String name,
            @RequestParam(required = false) String description,
            @RequestParam Long primaryMuscleGroupId,
            @RequestParam(required = false) Long secondaryMuscleGroupId,
            @RequestParam Long categoryId
    ) {
        ExerciseDTO exerciseDTO = exerciseService.createExercise(
                name, description, primaryMuscleGroupId, secondaryMuscleGroupId, categoryId
        );
        return ResponseEntity.ok(exerciseDTO);
    }

    @GetMapping
    public ResponseEntity<Page<ExerciseDTO>> getExercises(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String muscleGroup,
            Pageable pageable
    ) {
        Page<ExerciseDTO> exercises = exerciseService.getExercises(name, category, muscleGroup, pageable);
        return ResponseEntity.ok(exercises);
    }
}
