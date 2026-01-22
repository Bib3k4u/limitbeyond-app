package com.backend.limitbeyond.user.service;

import com.backend.limitbeyond.user.entity.CheckIn;
import com.backend.limitbeyond.user.entity.User;
import com.backend.limitbeyond.user.repository.CheckInRepository;
import com.backend.limitbeyond.user.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class CheckInService {

    private final CheckInRepository checkInRepository;
    private final UserRepository userRepository;

    public CheckInService(CheckInRepository checkInRepository, UserRepository userRepository) {
        this.checkInRepository = checkInRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public CheckIn checkIn(LocalDate date) {
        User user = getCurrentUser();
        LocalDate checkInDate = date != null ? date : LocalDate.now();

        // Check if already checked in for this date
        checkInRepository.findByUserUserIdAndCheckInDate(user.getUserId(), checkInDate)
                .ifPresent(existing -> {
                    throw new RuntimeException("Already checked in for this date");
                });

        CheckIn checkIn = new CheckIn();
        checkIn.setUser(user);
        checkIn.setCheckInDate(checkInDate);
        return checkInRepository.save(checkIn);
    }

    public void removeCheckIn(LocalDate date) {
        User user = getCurrentUser();
        LocalDate checkInDate = date != null ? date : LocalDate.now();

        CheckIn checkIn = checkInRepository.findByUserUserIdAndCheckInDate(user.getUserId(), checkInDate)
                .orElseThrow(() -> new RuntimeException("Check-in not found for this date"));

        checkInRepository.delete(checkIn);
    }

    public List<LocalDate> getCheckInDates(LocalDate startDate, LocalDate endDate) {
        User user = getCurrentUser();
        if (startDate == null) {
            startDate = LocalDate.now().minusMonths(1);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        return checkInRepository.findCheckInDatesByUserIdAndDateRange(user.getUserId(), startDate, endDate);
    }

    public boolean isCheckedIn(LocalDate date) {
        User user = getCurrentUser();
        LocalDate checkInDate = date != null ? date : LocalDate.now();
        return checkInRepository.findByUserUserIdAndCheckInDate(user.getUserId(), checkInDate).isPresent();
    }
}
