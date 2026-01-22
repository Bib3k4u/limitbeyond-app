package com.backend.limitbeyond.exercise.init;

import com.backend.limitbeyond.exercise.entity.Exercise;
import com.backend.limitbeyond.exercise.entity.ExerciseCategory;
import com.backend.limitbeyond.exercise.entity.MuscleGroup;
import com.backend.limitbeyond.exercise.repository.ExerciseCategoryRepository;
import com.backend.limitbeyond.exercise.repository.ExerciseRepository;
import com.backend.limitbeyond.exercise.repository.MuscleGroupRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@Order(3)
public class ExerciseInitializer implements CommandLineRunner {

    private final ExerciseRepository exerciseRepository;
    private final ExerciseCategoryRepository categoryRepository;
    private final MuscleGroupRepository muscleGroupRepository;

    public ExerciseInitializer(
            ExerciseRepository exerciseRepository,
            ExerciseCategoryRepository categoryRepository,
            MuscleGroupRepository muscleGroupRepository
    ) {
        this.exerciseRepository = exerciseRepository;
        this.categoryRepository = categoryRepository;
        this.muscleGroupRepository = muscleGroupRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (exerciseRepository.count() == 0) {
            // Fetch categories
            ExerciseCategory barbell = categoryRepository.findByName("Barbell").orElseThrow();
            ExerciseCategory dumbbell = categoryRepository.findByName("Dumbbell").orElseThrow();
            ExerciseCategory machine = categoryRepository.findByName("Machine").orElseThrow();
            ExerciseCategory bodyweight = categoryRepository.findByName("Bodyweight").orElseThrow();
            ExerciseCategory reps = categoryRepository.findByName("Reps").orElseThrow();
            ExerciseCategory duration = categoryRepository.findByName("Duration").orElseThrow();

            // Fetch muscle groups
            MuscleGroup chest = muscleGroupRepository.findByName("Chest").orElseThrow();
            MuscleGroup arms = muscleGroupRepository.findByName("Arms").orElseThrow();
            MuscleGroup shoulders = muscleGroupRepository.findByName("Shoulders").orElseThrow();
            MuscleGroup legs = muscleGroupRepository.findByName("Legs").orElseThrow();
            MuscleGroup back = muscleGroupRepository.findByName("Back").orElseThrow();
            MuscleGroup core = muscleGroupRepository.findByName("Core").orElseThrow();
            MuscleGroup cardio = muscleGroupRepository.findByName("Cardio").orElseThrow();

            // Initialize exercises
            List<Exercise> exercises = new ArrayList<>();

            // Chest exercises
            exercises.add(createExercise("Bench Press", "Lie on a flat bench and push the barbell upward.", barbell, chest, arms));
            exercises.add(createExercise("Incline Bench Press", "Lie on an incline bench and push the barbell upward.", barbell, chest, shoulders));
            exercises.add(createExercise("Decline Bench Press", "Lie on a decline bench and push the barbell upward.", barbell, chest, arms));
            exercises.add(createExercise("Dumbbell Fly", "Lie on a flat bench and fly the dumbbells outward.", dumbbell, chest, shoulders));
            exercises.add(createExercise("Chest Press Machine", "Use the chest press machine to push the handles forward.", machine, chest, arms));
            exercises.add(createExercise("Push-Up", "Place hands on the ground and push your body up.", bodyweight, chest, shoulders));
            exercises.add(createExercise("Dips", "Use parallel bars to lower and raise your body.", bodyweight, chest, arms));
            exercises.add(createExercise("Cable Crossover", "Use cables to pull handles across your chest.", machine, chest, shoulders));
            exercises.add(createExercise("Pec Deck Machine", "Use the pec deck machine to bring your arms together.", machine, chest, shoulders));
            exercises.add(createExercise("Landmine Press", "Press the barbell from the floor at an angle.", barbell, chest, shoulders));
            exercises.add(createExercise("Svend Press", "Press a weight plate between your palms.", reps, chest, arms));
            exercises.add(createExercise("Chest Dips", "Focus on the chest while performing dips.", bodyweight, chest, arms));

            // Arms exercises
            exercises.add(createExercise("Barbell Curl", "Curl the barbell upward using your biceps.", barbell, arms, null));
            exercises.add(createExercise("Dumbbell Curl", "Curl the dumbbells upward using your biceps.", dumbbell, arms, null));
            exercises.add(createExercise("Tricep Dips", "Use parallel bars to lower and raise your body using triceps.", bodyweight, arms, shoulders));
            exercises.add(createExercise("Skull Crushers", "Lie on a bench and lower the barbell behind your head.", barbell, arms, null));
            exercises.add(createExercise("Hammer Curl", "Curl the dumbbells with a neutral grip.", dumbbell, arms, null));
            exercises.add(createExercise("Tricep Pushdown", "Use a cable machine to push the bar downward.", machine, arms, null));
            exercises.add(createExercise("Preacher Curl", "Use a preacher bench to curl the barbell.", barbell, arms, null));
            exercises.add(createExercise("Overhead Tricep Extension", "Extend the dumbbell overhead using your triceps.", dumbbell, arms, shoulders));
            exercises.add(createExercise("Reverse Curl", "Curl the barbell with an overhand grip.", barbell, arms, null));
            exercises.add(createExercise("Concentration Curl", "Sit and curl the dumbbell with focused bicep contraction.", dumbbell, arms, null));
            exercises.add(createExercise("Close-Grip Bench Press", "Press the barbell with a close grip to target triceps.", barbell, arms, chest));
            exercises.add(createExercise("EZ Bar Curl", "Curl the EZ bar using your biceps.", barbell, arms, null));

            // Shoulders exercises
            exercises.add(createExercise("Overhead Press", "Press the barbell overhead from shoulder height.", barbell, shoulders, arms));
            exercises.add(createExercise("Dumbbell Shoulder Press", "Press the dumbbells overhead from shoulder height.", dumbbell, shoulders, arms));
            exercises.add(createExercise("Lateral Raise", "Raise the dumbbells outward to shoulder height.", dumbbell, shoulders, null));
            exercises.add(createExercise("Front Raise", "Raise the dumbbells forward to shoulder height.", dumbbell, shoulders, null));
            exercises.add(createExercise("Rear Delt Fly", "Bend forward and raise the dumbbells outward.", dumbbell, shoulders, back));
            exercises.add(createExercise("Upright Row", "Pull the barbell upward close to your body.", barbell, shoulders, arms));
            exercises.add(createExercise("Face Pull", "Use a cable machine to pull the rope toward your face.", machine, shoulders, back));
            exercises.add(createExercise("Arnold Press", "Rotate the dumbbells as you press them overhead.", dumbbell, shoulders, arms));
            exercises.add(createExercise("Shrugs", "Lift your shoulders upward using dumbbells or a barbell.", barbell, shoulders, null));
            exercises.add(createExercise("Bradford Press", "Press the barbell behind and then overhead.", barbell, shoulders, arms));
            exercises.add(createExercise("Plate Raise", "Raise a weight plate to shoulder height.", reps, shoulders, null));

            // Back exercises
            exercises.add(createExercise("Deadlift", "Lift the barbell from the ground to hip level.", barbell, back, legs));
            exercises.add(createExercise("Bent-Over Row", "Bend forward and row the barbell toward your waist.", barbell, back, arms));
            exercises.add(createExercise("Pull-Up", "Hang from a bar and pull your body up.", bodyweight, back, arms));
            exercises.add(createExercise("Lat Pulldown", "Use a cable machine to pull the bar toward your chest.", machine, back, arms));
            exercises.add(createExercise("Seated Row", "Use a cable machine to row the handles toward your waist.", machine, back, arms));
            exercises.add(createExercise("T-Bar Row", "Row the T-bar toward your waist.", machine, back, arms));
            exercises.add(createExercise("Single-Arm Dumbbell Row", "Row the dumbbell with one arm while bent over.", dumbbell, back, arms));
            exercises.add(createExercise("Reverse Fly", "Bend forward and raise the dumbbells outward.", dumbbell, back, shoulders));
            exercises.add(createExercise("Face Pull", "Use a cable machine to pull the rope toward your face.", machine, back, shoulders));
            exercises.add(createExercise("Good Morning", "Bend forward with the barbell on your shoulders.", barbell, back, legs));
            exercises.add(createExercise("Rack Pull", "Lift the barbell from a rack to hip level.", barbell, back, legs));

            // Legs exercises
            exercises.add(createExercise("Squat", "Stand with feet shoulder-width apart and lower your body.", barbell, legs, core));
            exercises.add(createExercise("Lunge", "Step forward and lower your body until both knees are bent.", bodyweight, legs, core));
            exercises.add(createExercise("Leg Press", "Use the leg press machine to push the platform away.", machine, legs, core));
            exercises.add(createExercise("Leg Curl", "Use the leg curl machine to curl your legs inward.", machine, legs, null));
            exercises.add(createExercise("Leg Extension", "Use the leg extension machine to extend your legs.", machine, legs, null));
            exercises.add(createExercise("Romanian Deadlift", "Lower the barbell while keeping your legs straight.", barbell, legs, back));
            exercises.add(createExercise("Calf Raise", "Raise your heels using a calf raise machine or bodyweight.", bodyweight, legs, null));
            exercises.add(createExercise("Bulgarian Split Squat", "Place one foot on a bench and squat with the other.", bodyweight, legs, core));
            exercises.add(createExercise("Hip Thrust", "Thrust your hips upward using a barbell or bodyweight.", barbell, legs, core));
            exercises.add(createExercise("Step-Up", "Step onto a bench and lower your body.", bodyweight, legs, core));
            exercises.add(createExercise("Sumo Deadlift", "Lift the barbell with a wide stance.", barbell, legs, back));

            // Core exercises
            exercises.add(createExercise("Plank", "Hold a push-up position with your body straight.", bodyweight, core, null));
            exercises.add(createExercise("Russian Twist", "Twist your torso while holding a weight.", bodyweight, core, null));
            exercises.add(createExercise("Leg Raise", "Lie on your back and raise your legs.", bodyweight, core, null));
            exercises.add(createExercise("Crunch", "Lie on your back and curl your torso upward.", bodyweight, core, null));
            exercises.add(createExercise("Hanging Leg Raise", "Hang from a bar and raise your legs.", bodyweight, core, null));
            exercises.add(createExercise("Cable Woodchopper", "Use a cable machine to twist your torso.", machine, core, null));
            exercises.add(createExercise("Ab Wheel Rollout", "Use an ab wheel to roll forward and backward.", bodyweight, core, null));
            exercises.add(createExercise("Bicycle Crunch", "Lie on your back and perform a cycling motion with your legs.", bodyweight, core, null));
            exercises.add(createExercise("Captain's Chair", "Use a captain's chair to raise your knees.", machine, core, null));
            exercises.add(createExercise("Dragon Flag", "Lie on a bench and lift your body using your core.", bodyweight, core, null));

            // Cardio exercises
            exercises.add(createExercise("Running", "Run at a steady pace for a set duration.", duration, cardio, legs));
            exercises.add(createExercise("Cycling", "Ride a bicycle at a steady pace.", duration, cardio, legs));
            exercises.add(createExercise("Jump Rope", "Jump over a rope for a set duration.", duration, cardio, legs));
            exercises.add(createExercise("Rowing", "Use a rowing machine for a set duration.", duration, cardio, back));
            exercises.add(createExercise("Swimming", "Swim laps for a set duration.", duration, cardio, null));
            exercises.add(createExercise("Burpees", "Perform a squat thrust followed by a jump.", reps, cardio, legs));
            exercises.add(createExercise("Mountain Climbers", "Run in place while in a plank position.", reps, cardio, core));
            exercises.add(createExercise("High Knees", "Run in place while lifting your knees high.", reps, cardio, legs));
            exercises.add(createExercise("Stair Climbing", "Climb stairs for a set duration.", duration, cardio, legs));

            exerciseRepository.saveAll(exercises);
        }
    }

    private Exercise createExercise(
            String name,
            String description,
            ExerciseCategory category,
            MuscleGroup primary,
            MuscleGroup secondary
    ) {
        Exercise exercise = new Exercise();
        exercise.setName(name);
        exercise.setDescription(description);
        exercise.setCategory(category);
        exercise.setPrimaryMuscleGroup(primary);
        exercise.setSecondaryMuscleGroup(secondary);
        return exercise;
    }
}
