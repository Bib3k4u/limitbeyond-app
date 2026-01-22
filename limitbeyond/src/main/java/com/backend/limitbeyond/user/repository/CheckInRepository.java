package com.backend.limitbeyond.user.repository;

import com.backend.limitbeyond.user.entity.CheckIn;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CheckInRepository extends JpaRepository<CheckIn, String> {
    Optional<CheckIn> findByUserUserIdAndCheckInDate(String userId, LocalDate checkInDate);
    
    List<CheckIn> findByUserUserId(String userId);
    
    @Query("SELECT c.checkInDate FROM CheckIn c WHERE c.user.userId = :userId AND c.checkInDate BETWEEN :startDate AND :endDate")
    List<LocalDate> findCheckInDatesByUserIdAndDateRange(@Param("userId") String userId, 
                                                          @Param("startDate") LocalDate startDate, 
                                                          @Param("endDate") LocalDate endDate);
}
