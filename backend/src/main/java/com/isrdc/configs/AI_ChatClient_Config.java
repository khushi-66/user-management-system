package com.isrdc.configs;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.fasterxml.jackson.databind.ObjectMapper;

@Configuration
public class AI_ChatClient_Config {
	
    @Bean
	public ChatClient chatClient(ChatClient.Builder builder) {
		
		return builder.build();
		
	}
    
    @Bean
    public ObjectMapper objectMapper() {
        return new ObjectMapper().findAndRegisterModules();
    }

}
