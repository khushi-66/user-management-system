package com.isrdc.repos;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.isrdc.entities.LoginHistory;



public interface LoginHistoryRepo extends JpaRepository<LoginHistory, Integer>{
public Optional<LoginHistory> findById(Integer id);
}
