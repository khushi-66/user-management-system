package com.isrdc.entities;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Column(name = "age")
    private Integer age;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "profile_id")
    private Integer profileId;

    // Career Interest
    
    private List<
    @Pattern(
        regexp = "^[a-zA-Z\\s]*$",
        message = "Only letters and spaces are allowed"
    )
    @Size(
        max = 100,
        message = "Each career interest cannot exceed 100 characters"
    )
    String
> careerInterests;

    // Date of Birth
    @Past(message = "Date of birth must be in the past")
    @Column(name = "dob")
    private LocalDateTime dob;

    // Address
    @Size(max = 500,
          message = "Address cannot exceed 500 characters")
    @Column(name = "address", length = 500)
    private String address;

    // Cloudinary Secure Image URL
    @Size(max = 1000,
          message = "Profile URL cannot exceed 1000 characters")
    @Column(name = "profile_url", length = 1000)
    private String profileUrl;

    // Cloudinary Public ID
    @Size(max = 255,
          message = "Profile public ID cannot exceed 255 characters")
    @Column(name = "profile_public_id", length = 255)
    private String publicProfileId;

    // Profile Bio
    @Size(max = 1000,
          message = "Bio cannot exceed 1000 characters")
    @Column(name = "bio", length = 1000)
    private String bio;

    // Profession
    @Size(max = 150,
          message = "Profession cannot exceed 150 characters")
    @Column(name = "profession", length = 150)
    private String profession;

    // Skills stored as JSON
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "skills", columnDefinition = "JSON")
    private List<
       
    @Size(max = 50,
              message = "Each skill cannot exceed 50 characters")
        String
    > skills;

    // One-to-One relationship with AI Insights
    @OneToMany(
            mappedBy = "userProfile",
            fetch = FetchType.LAZY,
            cascade = CascadeType.ALL
        )
        private List<AI_Insights> aiInsights;


   

	// One User has one UserProfile
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    // One UserProfile has multiple Education records
    @OneToMany(
        mappedBy = "userProfile",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<UserEducation> educationList;

    // ===============================
    // GETTERS AND SETTERS
    // ===============================

    public Integer getProfileId() {
        return profileId;
    }

    public void setProfileId(Integer profileId) {
        this.profileId = profileId;
    }

   

    public List<String> getCareerInterests() {
		return careerInterests;
	}

	public void setCareerInterests(List<String> careerInterests){
		this.careerInterests = careerInterests;
	}

	public Integer getAge() {

        if (dob == null) {
            return null;
        }

        return Period.between(
            dob.toLocalDate(),
            LocalDate.now()
        ).getYears();
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public LocalDateTime getDob() {
        return dob;
    }

    public void setDob(LocalDateTime dob) {
        this.dob = dob;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getProfileUrl() {
        return profileUrl;
    }

    public void setProfileUrl(String profileUrl) {
        this.profileUrl = profileUrl;
    }

    public String getPublicProfileId() {
        return publicProfileId;
    }

    public void setPublicProfileId(String publicProfileId) {
        this.publicProfileId = publicProfileId;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getProfession() {
        return profession;
    }

    public void setProfession(String profession) {
        this.profession = profession;
    }

    public List<String> getSkills() {
        return skills;
    }

    public void setSkills(List<String> skills) {
        this.skills = skills;
    }

   

    public List<AI_Insights> getAiInsights() {
		return aiInsights;
	}

	public void setAiInsights(List<AI_Insights> aiInsights) {
		this.aiInsights = aiInsights;
	}

	public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public List<UserEducation> getEducationList() {
        return educationList;
    }

    public void setEducationList(List<UserEducation> educationList) {
        this.educationList = educationList;
    }
}
