package com.isrdc.repos;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.isrdc.entities.UserProfile;

public interface UserProfileRepo extends JpaRepository<UserProfile, Integer>{
public Optional<UserProfile> findById(Integer id);
}
