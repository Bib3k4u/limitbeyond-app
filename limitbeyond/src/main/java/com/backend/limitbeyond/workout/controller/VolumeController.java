package com.backend.limitbeyond.workout.controller;

import com.backend.limitbeyond.workout.dto.ExerciseHistoryDTO;
import com.backend.limitbeyond.workout.service.WorkoutService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/volume")
public class VolumeController {

    private final WorkoutService workoutService;

    public VolumeController(WorkoutService workoutService) {
        this.workoutService = workoutService;
    }

    @GetMapping("/by-exercise")
    public ResponseEntity<Map<LocalDate, Double>> getVolumeByExerciseAndDateRange(
            @RequestParam String exerciseId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        if (startDate == null) {
            startDate = LocalDate.now().minusMonths(3);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        List<ExerciseHistoryDTO> history = workoutService.getExerciseHistory(exerciseId, startDate, endDate);

        Map<LocalDate, Double> volumeByDate = history.stream()
                .collect(Collectors.toMap(
                        ExerciseHistoryDTO::date,
                        ExerciseHistoryDTO::totalVolume,
                        (v1, v2) -> v1 + v2 // Merge volumes if same date
                ));

        return ResponseEntity.ok(volumeByDate);
    }

    @GetMapping("/total-by-exercise")
    public ResponseEntity<Map<String, Double>> getTotalVolumeByExerciseAndDateRange(
            @RequestParam String exerciseId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        if (startDate == null) {
            startDate = LocalDate.now().minusMonths(3);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        List<ExerciseHistoryDTO> history = workoutService.getExerciseHistory(exerciseId, startDate, endDate);

        Double totalVolume = history.stream()
                .mapToDouble(ExerciseHistoryDTO::totalVolume)
                .sum();

        return ResponseEntity.ok(Map.of("totalVolume", totalVolume));
    }
}
