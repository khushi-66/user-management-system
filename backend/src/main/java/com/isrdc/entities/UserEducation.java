
package com.isrdc.entities;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Column;
import jakarta.persistence.Table;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "user_educations")
public class UserEducation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "education_id")
    private Integer educationId;

    // Many Education records belong to one UserProfile
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id", nullable = false)
    private UserProfile userProfile;

    @NotBlank(message = "Qualification is required")
    @Size(max = 50, message = "Qualification cannot exceed 50 characters")
    @Column(name = "qualification", length = 50, nullable = false)
    private String qualification;

    @NotBlank(message = "School or college name is required")
    @Size(max = 200, message = "School or college name cannot exceed 200 characters")
    @Column(name = "school_or_college_name", length = 200, nullable = false)
    private String schoolOrCollegeName;

    @Size(max = 200, message = "Board or university cannot exceed 200 characters")
    @Column(name = "board_or_university", length = 200)
    private String boardOrUniversity;

    @Size(max = 150, message = "Course name cannot exceed 150 characters")
    @Column(name = "course_name", length = 150)
    private String courseName;

    @Size(max = 100, message = "Stream cannot exceed 100 characters")
    @Column(name = "stream", length = 100)
    private String stream;

    @Size(max = 150, message = "Specialization cannot exceed 150 characters")
    @Column(name = "specialization", length = 150)
    private String specialization;

    @NotNull(message = "Start year is required")
    @Min(value = 1950, message = "Start year must be valid")
    @Max(value = 2100, message = "Start year must be valid")
    @Column(name = "start_year")
    private Integer startYear;

    @Min(value = 1950, message = "End year must be valid")
    @Max(value = 2100, message = "End year must be valid")
    @Column(name = "end_year")
    private Integer endYear;

    // Percentage or CGPA
    @Size(max = 20, message = "Result type cannot exceed 20 characters")
    @Column(name = "result_type", length = 20)
    private String resultType;

    @DecimalMin(value = "0.0", message = "Result cannot be negative")
    @DecimalMax(value = "100.0", message = "Percentage cannot exceed 100")
    @Column(name = "result")
    private Double result;

    @Column(name = "currently_studying")
    private Boolean currentlyStudying = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;


    // Automatically set timestamps
    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }


    // ===============================
    // GETTERS AND SETTERS
    // ===============================

    public Integer getEducationId() {
        return educationId;
    }

    public void setEducationId(Integer educationId) {
        this.educationId = educationId;
    }

    public String getQualification() {
        return qualification;
    }

    public void setQualification(String qualification) {
        this.qualification = qualification;
    }

    public String getSchoolOrCollegeName() {
        return schoolOrCollegeName;
    }

    public void setSchoolOrCollegeName(String schoolOrCollegeName) {
        this.schoolOrCollegeName = schoolOrCollegeName;
    }

    public String getBoardOrUniversity() {
        return boardOrUniversity;
    }

    public void setBoardOrUniversity(String boardOrUniversity) {
        this.boardOrUniversity = boardOrUniversity;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getStream() {
        return stream;
    }

    public void setStream(String stream) {
        this.stream = stream;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public Integer getStartYear() {
        return startYear;
    }

    public void setStartYear(Integer startYear) {
        this.startYear = startYear;
    }

    public Integer getEndYear() {
        return endYear;
    }

    public void setEndYear(Integer endYear) {
        this.endYear = endYear;
    }

    public String getResultType() {
        return resultType;
    }

    public void setResultType(String resultType) {
        this.resultType = resultType;
    }

    public Double getResult() {
        return result;
    }

    public void setResult(Double result) {
        this.result = result;
    }

    public Boolean getCurrentlyStudying() {
        return currentlyStudying;
    }

    public void setCurrentlyStudying(Boolean currentlyStudying) {
        this.currentlyStudying = currentlyStudying;
    }

    public UserProfile getUserProfile() {
        return userProfile;
    }

    public void setUserProfile(UserProfile userProfile) {
        this.userProfile = userProfile;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
