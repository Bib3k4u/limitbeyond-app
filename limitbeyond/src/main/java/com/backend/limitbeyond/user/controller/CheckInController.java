package com.backend.limitbeyond.user.controller;

import com.backend.limitbeyond.user.entity.CheckIn;
import com.backend.limitbeyond.user.service.CheckInService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/checkins")
public class CheckInController {

    private final CheckInService checkInService;

    public CheckInController(CheckInService checkInService) {
        this.checkInService = checkInService;
    }

    @PostMapping
    public ResponseEntity<?> checkIn(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        try {
            CheckIn checkIn = checkInService.checkIn(date);
            Map<String, Object> response = new HashMap<>();
            response.put("checkInId", checkIn.getCheckInId());
            response.put("checkInDate", checkIn.getCheckInDate());
            response.put("message", "Checked in successfully");
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping
    public ResponseEntity<?> removeCheckIn(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        try {
            checkInService.removeCheckIn(date);
            return ResponseEntity.ok(new MessageResponse("Check-in removed successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping("/dates")
    public ResponseEntity<List<LocalDate>> getCheckInDates(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        List<LocalDate> dates = checkInService.getCheckInDates(startDate, endDate);
        return ResponseEntity.ok(dates);
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Boolean>> isCheckedIn(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        boolean checkedIn = checkInService.isCheckedIn(date);
        Map<String, Boolean> response = new HashMap<>();
        response.put("checkedIn", checkedIn);
        return ResponseEntity.ok(response);
    }

    // Inner classes
    public static class ErrorResponse {
        private String message;

        public ErrorResponse(String message) {
            this.message = message;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }
    }

    public static class MessageResponse {
        private String message;

        public MessageResponse(String message) {
            this.message = message;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }
    }
}
