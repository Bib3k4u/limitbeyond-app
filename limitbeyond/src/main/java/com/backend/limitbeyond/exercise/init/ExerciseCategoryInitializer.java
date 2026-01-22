package com.backend.limitbeyond.exercise.init;

import com.backend.limitbeyond.exercise.entity.ExerciseCategory;
import com.backend.limitbeyond.exercise.repository.ExerciseCategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
@Order(1)
public class ExerciseCategoryInitializer implements CommandLineRunner {

    private final ExerciseCategoryRepository categoryRepository;

    public ExerciseCategoryInitializer(ExerciseCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (categoryRepository.count() == 0) {
            List<String> categories = Arrays.asList(
                    "Barbell", "Dumbbell", "Machine", "Bodyweight", "Reps", "Duration"
            );
            categories.forEach(category -> {
                ExerciseCategory ec = new ExerciseCategory(category);
                categoryRepository.save(ec);
            });
        }
    }
}
