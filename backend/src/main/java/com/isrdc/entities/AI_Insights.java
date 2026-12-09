package com.isrdc.entities;

import java.time.LocalDateTime;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name="AI_Insights")
public class AI_Insights {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer insightId;

    // AI Profile Summary
    @Column(columnDefinition = "TEXT")
    private String profileSummary;

    // User's Key Strengths
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSON")
    private List<String> keyStrengths;

    // Recommended Career Options
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSON")
    private List<String> careerRecommendations;

    // Skills user needs to improve
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSON")
    private List<String> skillGaps;

    // Personalized Learning Roadmap
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSON")
    private List<String> learningRoadmap;

    // Suggested Projects
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSON")
    private List<String> projectRecommendations;

    // Career Improvement Suggestions
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSON")
    private List<String> careerSuggestions;

    // Overall Career Assessment
    @Column(columnDefinition = "TEXT")
    private String overallAssessment;

    // AI generation status
    private String insightsStatus;

    private LocalDateTime createdAt;

   

    // One-to-One with UserProfile
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id", nullable = false)
    private UserProfile userProfile;


    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
       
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


    public LocalDateTime getCreatedAt() {
		return createdAt;
	}



	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}



	public UserProfile getUserProfile() {
        return userProfile;
    }

    public void setUserProfile(UserProfile userProfile) {
        this.userProfile = userProfile;
    }
}
