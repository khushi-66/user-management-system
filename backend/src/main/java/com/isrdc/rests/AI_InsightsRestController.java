package com.isrdc.rests;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.isrdc.services.AIInsightsService;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class AI_InsightsRestController {
@Autowired
private AIInsightsService aiServ;
	@GetMapping("/get-ai-insights/{profileId}")
	public ResponseEntity<?>fetchAIInsights(@PathVariable("profileId") Integer profileId){
		
	return	ResponseEntity.ok(Map.of(
			 "status","success",
			 "message","fetched ai response successfully",
			 "aiResponse",aiServ.fetchAIInsights(profileId)
			));
	}

}
