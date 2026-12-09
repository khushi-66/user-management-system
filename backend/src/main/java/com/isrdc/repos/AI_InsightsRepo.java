package com.isrdc.repos;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.isrdc.entities.AI_Insights;

public interface AI_InsightsRepo extends JpaRepository<AI_Insights, Integer> {
	   Optional<AI_Insights>
	    findFirstByUserProfile_ProfileIdAndInsightsStatusIgnoreCaseOrderByCreatedAtDesc(
	            Integer profileId,
	            String insightsStatus
	    );

	    // Fetch complete AI generation history
	    List<AI_Insights> 
	    findByUserProfile_ProfileIdOrderByCreatedAtDesc(Integer profileId);

	    // Count successful and failed AI generations
	    long countByInsightsStatusIgnoreCase(String insightsStatus);
}
