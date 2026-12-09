package com.isrdc.repos;

import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;


import com.isrdc.entities.LoginAttempts;

public interface LoginAttemptsRepo extends JpaRepository<LoginAttempts, Integer> {

    // Total successful attempts
    long countByStatusIgnoreCase(String status);

    // Total attempts in a date range
    long countByAttemptTimeBetween(
        LocalDateTime start,
        LocalDateTime end
    );

    // Status-wise attempts in a date range
    long countByStatusIgnoreCaseAndAttemptTimeBetween(
        String status,
        LocalDateTime start,
        LocalDateTime end
    );

    // Particular email ke failed attempts within a time window
    long countByEmailIgnoreCaseAndStatusIgnoreCaseAndAttemptTimeAfter(
        String email,
        String status,
        LocalDateTime after
    );

    // Particular IP ke failed attempts within a time window
    long countByIpAddressAndStatusIgnoreCaseAndAttemptTimeAfter(
        String ipAddress,
        String status,
        LocalDateTime after
    );
}