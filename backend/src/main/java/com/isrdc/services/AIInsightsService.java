package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.isrdc.dtos.*;
import com.isrdc.entities.AI_Insights;
import com.isrdc.entities.UserProfile;
import com.isrdc.events.UserDataPublisher;
import com.isrdc.repos.AI_InsightsRepo;
import com.isrdc.repos.UserProfileRepo;

import jakarta.transaction.Transactional;

@Service
public class AIInsightsService {

    @Autowired
    private ChatClient chatClient;
@Autowired
private UserEducationService eduServ;
    @Autowired
    private ObjectMapper objectMapper;
@Autowired
private AI_InsightsRepo repo;
@Autowired
private UserProfileRepo profileRepo;
@Autowired
private UserProfileService profileServ;
@Autowired
private UserDataPublisher eventPublisher;
@Autowired
private UserService userServ;
@Autowired
private NotificationService notServ;


public void saveAndgenerate_Insights(Integer profileId) {

    UserProfile profile = profileRepo.findById(profileId)
            .orElseThrow(() ->
                    new RuntimeException("User profile not found"));

    AI_Insights aiInsights = new AI_Insights();
            

    aiInsights.setUserProfile(profile);

    AI_InsightsDto dto;

    // AI response generation
    try {
        dto = getAIInsightsResponse(profileId);

    } catch (Exception e) {

        aiInsights.setInsightsStatus("failed");
        aiInsights.setCreatedAt(LocalDateTime.now());
        repo.save(aiInsights);
        notServ.createAdminNotification(
        	    "AI Insights Generation Failed",
        	    profile.getUser().getName() + " encountered an issue while generating AI-powered career insights. Please check the AI service logs."
        	);

        System.err.println("AI generation failed: " + e.getMessage());

        return;
    }

    // Save successful response
    aiInsights.setProfileSummary(dto.getProfileSummary());
    aiInsights.setKeyStrengths(dto.getKeyStrengths());
    aiInsights.setCareerRecommendations(dto.getCareerRecommendations());
    aiInsights.setSkillGaps(dto.getSkillGaps());
    aiInsights.setLearningRoadmap(dto.getLearningRoadmap());
    aiInsights.setProjectRecommendations(dto.getProjectRecommendations());
    aiInsights.setCareerSuggestions(dto.getCareerSuggestions());
    aiInsights.setOverallAssessment(dto.getOverallAssessment());

    aiInsights.setInsightsStatus("generated");
    aiInsights.setCreatedAt(LocalDateTime.now());
    repo.save(aiInsights);
    profileRepo.save(profile);

    notServ.createNotification(
        profileId,
        "AI Insights Updated",
        "Your AI-powered career insights have been successfully generated."
    );
    
}




@Transactional
public AI_InsightsDto getAIInsightsResponse(  Integer id) {
	UserDto user = userServ.findUserById(id);
    try {

Map<String, Object> userData = new java.util.LinkedHashMap<>();

// 1. Basic user information
Map<String, Object> basicUserData = new java.util.LinkedHashMap<>();

if (user != null && user.getName() != null) {
    basicUserData.put("name", user.getName());
}

userData.put("user", basicUserData);

// 2. Fetch profile only if available
Map<String, Object> profileData = new java.util.LinkedHashMap<>();

profileRepo.findById(id).ifPresent(profile -> {

    if (profile.getProfession() != null) {
        profileData.put("profession", profile.getProfession());
    }

    if (profile.getBio() != null) {
        profileData.put("bio", profile.getBio());
    }

    if (profile.getSkills() != null
            && !profile.getSkills().isEmpty()) {
        profileData.put("skills", profile.getSkills());
    }

    if (profile.getCareerInterests() != null
            && !profile.getCareerInterests().isEmpty()) {
        profileData.put("careerInterests",
                profile.getCareerInterests());
    }
});

userData.put("profile", profileData);

// 3. Fetch education if available
List<UserEducationdto> educations =
        eduServ.fetchAllEducation(id);

if (educations == null) {
    educations = java.util.Collections.emptyList();
}

userData.put("education", educations);

// 4. Convert available data into JSON
String jsonData = objectMapper.writeValueAsString(userData);

System.out.println("========== USER DATA SENT TO GEMINI ==========");
System.out.println(jsonData);


        // 3. Prepare AI prompt


String prompt = """

        You are an expert AI career advisor and professional
        career guidance assistant.

        Your task is to analyze the user's available information
        and generate useful, personalized career insights.

        USER DATA:

        %s

        ==========================================
        IMPORTANT DATA ANALYSIS INSTRUCTIONS
        ==========================================

        1. USER DATA MAY BE INCOMPLETE

        The user may have provided:
        - Only their name.
        - Name and basic profile information.
        - Profile information without education.
        - Education without skills.
        - Some skills and career interests.
        - Complete profile and education information.

        Handle every situation properly.

        2. USE ONLY AVAILABLE INFORMATION

        Analyze all non-empty information provided in USER DATA.

        Never assume missing qualifications, skills, profession,
        work experience, achievements or career interests.

        3. WHEN ONLY NAME IS AVAILABLE

        If the user has provided only their name:

        - Still generate a basic career guidance response.
        - Clearly explain that personal career information
          is currently limited.
        - Do not claim any specific professional strengths.
        - Suggest general career exploration steps.
        - Provide beginner-friendly learning guidance.
        - Explain what additional information is needed
          for personalized recommendations.

        4. WHEN PROFILE IS PARTIALLY AVAILABLE

        Use the available profession, bio, skills and career
        interests to generate relevant recommendations.

        Do not assume information for missing fields.

        5. WHEN EDUCATION IS MISSING

        Clearly mention that education details are unavailable.
        Do not invent degrees, institutions or qualifications.

        6. WHEN COMPLETE INFORMATION IS AVAILABLE

        Analyze the relationship between education, profession,
        skills and career interests.

        Generate detailed and personalized career insights.

        7. MISSING INFORMATION

        Clearly identify missing information that would improve
        the accuracy of career recommendations.

        8. RECOMMENDATION QUALITY

        Recommendations must match the available information.

        If information is limited, provide general guidance
        rather than pretending it is personalized.

        ==========================================
        GENERATE THE FOLLOWING INSIGHTS
        ==========================================

        1. Professional Profile Summary
        2. Key Strengths
        3. Career Recommendations
        4. Missing Skills and Information
        5. Learning Roadmap
        6. Project Recommendations
        7. Career Suggestions
        8. Overall Assessment

        ==========================================
        RESPONSE RULES
        ==========================================

        - Return ONLY one valid JSON object.
        - Do not include Markdown code fences.
        - Use simple, professional and understandable language.
        - Do not return null values.
        - All array fields must contain meaningful strings.
        - Do not return empty arrays.
        - Do not invent personal information.
        - Do not expose private or sensitive user information.
        - If data is insufficient, clearly communicate the limitation.
        - Keep recommendations practical and relevant.

        Use these exact JSON keys:

        {
          "profileSummary": "string",
          "keyStrengths": ["string"],
          "careerRecommendations": ["string"],
          "skillGaps": ["string"],
          "learningRoadmap": ["string"],
          "projectRecommendations": ["string"],
          "careerSuggestions": ["string"],
          "overallAssessment": "string"
        }

        """.formatted(jsonData);

        // 4. Call Gemini
//Call Gemini and get complete response metadata
ChatResponse chatResponse = chatClient.prompt()
     .user(prompt)
     .call()
     .chatResponse();

if (chatResponse == null || chatResponse.getResult() == null) {
 throw new RuntimeException("Gemini returned no response");
}

String response = chatResponse.getResult()
     .getOutput()
     .getText();

//Check finish reason
String finishReason = chatResponse.getResult()
     .getMetadata()
     .getFinishReason();

System.out.println("========== GEMINI RESPONSE ==========");
System.out.println("Response length: " +
     (response == null ? 0 : response.length()));

System.out.println("Finish reason: " + finishReason);
System.out.println(response);
System.out.println("========== END GEMINI RESPONSE ==========");

if (response == null || response.isBlank()) {
 throw new RuntimeException("Gemini returned empty response");
}

if ("MAX_TOKENS".equalsIgnoreCase(finishReason)
     || "MAX_OUTPUT_TOKENS".equalsIgnoreCase(finishReason)) {
 throw new RuntimeException(
         "Gemini response was truncated due to token limit"
 );
}
        // 6. Remove Markdown fences if present
        response = response.trim();

        if (response.startsWith("```")) {
            response = response
                    .replaceFirst("^```(?:json)?\\s*", "")
                    .replaceFirst("\\s*```$", "")
                    .trim();
        }

        // 7. Validate JSON before DTO conversion
        if (!objectMapper.readTree(response).isObject()) {
            throw new RuntimeException("Gemini response is not a JSON object");
        }

        // 8. Convert JSON into DTO
        AI_InsightsDto aiResponse =
                objectMapper.readValue(response, AI_InsightsDto.class);

        if (aiResponse.getProfileSummary() == null
                || aiResponse.getOverallAssessment() == null
                || aiResponse.getKeyStrengths() == null
                || aiResponse.getCareerRecommendations() == null
                || aiResponse.getSkillGaps() == null
                || aiResponse.getLearningRoadmap() == null
                || aiResponse.getProjectRecommendations() == null
                || aiResponse.getCareerSuggestions() == null) {

            throw new RuntimeException(
                    "Gemini response is missing required fields"
            );
        }
        notServ.createAdminNotification(
        	    "AI Insights Generated",
        	    user.getName() + " has successfully generated AI-powered career insights on CareerPilot AI."
        	);
        
        return aiResponse;

   
    
    
    } catch (Exception e) {
    	notServ.createAdminNotification(
    		    "AI Insights Generation Failed",
    		    user.getName() + " encountered an issue while generating AI-powered career insights. Please check the AI service logs."
    		);

        System.err.println("========== AI INSIGHTS ERROR ==========");

        e.printStackTrace();

        Throwable cause = e;

        while (cause != null) {
            System.err.println(
                "CAUSE: " + cause.getClass().getName()
                + " | MESSAGE: " + cause.getMessage()
            );

            cause = cause.getCause();
        }

        System.err.println("========== END AI INSIGHTS ERROR ==========");

        throw new RuntimeException(
            "Failed to generate AI insights", e
        );
    }
    
   
    	
    }

@Transactional
public AI_InsightsDto fetchAIInsights(Integer profileId) {
	 AI_Insights ai = repo.
			 findFirstByUserProfile_ProfileIdAndInsightsStatusIgnoreCaseOrderByCreatedAtDesc(
	                    profileId,
	                    "generated"
	            )
	            .orElseThrow(() ->
	                    new RuntimeException(
	                            "No successful AI Insights found for profile: "
	                            + profileId
	                    )
	            );
	 AI_InsightsDto dto=new AI_InsightsDto();
	  BeanUtils.copyProperties(ai, dto);
	  return dto;
}

}


