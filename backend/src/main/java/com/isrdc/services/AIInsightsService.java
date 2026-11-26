package com.isrdc.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isrdc.repos.AI_InsightsRepo;

@Service
public class AIInsightsService {

	@Autowired
	private AI_InsightsRepo repo;

}
