package com.isrdc.dtos;

import java.time.LocalDateTime;
import java.util.List;


import com.isrdc.entities.UserProfile;



public class AI_InsightsDto {


   
    private Integer insightId;
    private String profileSummary;
    private List<String> keyStrengths;
    private List<String> careerRecommendations;
    private List<String> skillGaps;
    private List<String> learningRoadmap;
    private List<String> projectRecommendations;
    private List<String> careerSuggestions;
    private String overallAssessment;
    private String insightsStatus;
    private LocalDateTime generatedAt;
    private LocalDateTime updatedAt;
   
   
    public void onCreate() {
        generatedAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

   
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Integer getInsightId() {
        return insightId;
    }

    public void setInsightId(Integer insightId) {
        this.insightId = insightId;
    }

    public String getProfileSummary() {
        return profileSummary;
    }

    public void setProfileSummary(String profileSummary) {
        this.profileSummary = profileSummary;
    }

    public List<String> getKeyStrengths() {
        return keyStrengths;
    }

    public void setKeyStrengths(List<String> keyStrengths) {
        this.keyStrengths = keyStrengths;
    }

    public List<String> getCareerRecommendations() {
        return careerRecommendations;
    }

    public void setCareerRecommendations(List<String> careerRecommendations) {
        this.careerRecommendations = careerRecommendations;
    }

    public List<String> getSkillGaps() {
        return skillGaps;
    }

    public void setSkillGaps(List<String> skillGaps) {
        this.skillGaps = skillGaps;
    }

    public List<String> getLearningRoadmap() {
        return learningRoadmap;
    }

    public void setLearningRoadmap(List<String> learningRoadmap) {
        this.learningRoadmap = learningRoadmap;
    }

    public List<String> getProjectRecommendations() {
        return projectRecommendations;
    }

    public void setProjectRecommendations(List<String> projectRecommendations) {
        this.projectRecommendations = projectRecommendations;
    }

    public List<String> getCareerSuggestions() {
        return careerSuggestions;
    }

    public void setCareerSuggestions(List<String> careerSuggestions) {
        this.careerSuggestions = careerSuggestions;
    }

    public String getOverallAssessment() {
        return overallAssessment;
    }

    public void setOverallAssessment(String overallAssessment) {
        this.overallAssessment = overallAssessment;
    }

    public String getInsightsStatus() {
        return insightsStatus;
    }

    public void setInsightsStatus(String insightsStatus) {
        this.insightsStatus = insightsStatus;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(LocalDateTime generatedAt) {
        this.generatedAt = generatedAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

   
}
