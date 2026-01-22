package com.backend.limitbeyond.exercise.init;

import com.backend.limitbeyond.exercise.entity.MuscleGroup;
import com.backend.limitbeyond.exercise.repository.MuscleGroupRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
@Order(2)
public class MuscleGroupInitializer implements CommandLineRunner {

    private final MuscleGroupRepository muscleGroupRepository;

    public MuscleGroupInitializer(MuscleGroupRepository muscleGroupRepository) {
        this.muscleGroupRepository = muscleGroupRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (muscleGroupRepository.count() == 0) {
            List<String> muscleGroups = Arrays.asList(
                    "Arms", "Back", "Chest", "Legs", "Shoulders", "Other", "Cardio", "Core"
            );
            muscleGroups.forEach(mg -> {
                MuscleGroup group = new MuscleGroup(mg);
                muscleGroupRepository.save(group);
            });
        }
    }
}
