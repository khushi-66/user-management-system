package com.isrdc.repos;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.isrdc.entities.AI_Insights;

public interface AI_InsightsRepo extends JpaRepository<AI_Insights, Integer> {
	Optional<AI_Insights> findByUserProfile_ProfileId(Integer profileId);
}
