
package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.isrdc.dtos.UserEducationdto;
import com.isrdc.entities.UserEducation;
import com.isrdc.entities.UserProfile;
import com.isrdc.events.UserDataPublisher;
import com.isrdc.repos.UserEducationRepo;
import com.isrdc.repos.UserProfileRepo;

@Service
public class UserEducationService {

    @Autowired
    private UserDataPublisher eventPublisher;

    @Autowired
    private UserEducationRepo repo;

    @Autowired
    private UserProfileRepo profileRepo;

    // Fetch all education records
    @Transactional(readOnly = true)
    public List<UserEducationdto> fetchAllEducation(Integer profileId) {

        List<UserEducation> educations =
                repo.findByUserProfile_ProfileId(profileId);

        List<UserEducationdto> educationdtos = new ArrayList<>();

        for (UserEducation education : educations) {

            UserEducationdto dto = new UserEducationdto();

            dto.setEducationId(education.getEducationId());
            dto.setQualification(education.getQualification());
            dto.setSchoolOrCollegeName(education.getSchoolOrCollegeName());
            dto.setBoardOrUniversity(education.getBoardOrUniversity());
            dto.setCourseName(education.getCourseName());
            dto.setStream(education.getStream());
            dto.setSpecialization(education.getSpecialization());
            dto.setStartYear(education.getStartYear());
            dto.setEndYear(education.getEndYear());
            dto.setResultType(education.getResultType());
            dto.setResult(education.getResult());
            dto.setCurrentlyStudying(education.getCurrentlyStudying());
            dto.setCreatedAt(education.getCreatedAt());
            dto.setUpdatedAt(education.getUpdatedAt());

            educationdtos.add(dto);
        }

        return educationdtos;
    }

    // Update education
    @Transactional
    public void updateEducation(UserEducationdto dto, Integer educationId) {

        UserEducation education = getEducationById(educationId);

        UserProfile profile = education.getUserProfile();

        education.setBoardOrUniversity(dto.getBoardOrUniversity());
        education.setCourseName(dto.getCourseName());
        education.setCurrentlyStudying(dto.getCurrentlyStudying());
        education.setEndYear(dto.getEndYear());
        education.setQualification(dto.getQualification());
        education.setResult(dto.getResult());
        education.setResultType(dto.getResultType());
        education.setSchoolOrCollegeName(dto.getSchoolOrCollegeName());
        education.setSpecialization(dto.getSpecialization());
        education.setStartYear(dto.getStartYear());
        education.setStream(dto.getStream());
        education.setUpdatedAt(LocalDateTime.now());

        repo.save(education);

        // Generate updated AI insights after transaction commits
        eventPublisher.publish(profile.getProfileId());
    }

    // Save new education
    @Transactional
    public void saveEducation(UserEducationdto dto, Integer profileId) {

        UserProfile profile = profileRepo.findById(profileId)
                .orElseThrow(() ->
                        new RuntimeException("Profile not found"));

        UserEducation education = new UserEducation();

        education.setBoardOrUniversity(dto.getBoardOrUniversity());
        education.setCourseName(dto.getCourseName());
        education.setCurrentlyStudying(dto.getCurrentlyStudying());
        education.setEndYear(dto.getEndYear());
        education.setQualification(dto.getQualification());
        education.setResult(dto.getResult());
        education.setResultType(dto.getResultType());
        education.setSchoolOrCollegeName(dto.getSchoolOrCollegeName());
        education.setSpecialization(dto.getSpecialization());
        education.setStartYear(dto.getStartYear());
        education.setStream(dto.getStream());

        education.setUserProfile(profile);

        repo.save(education);

        // Generate updated AI insights after transaction commits
        eventPublisher.publish(profileId);
    }

    // Delete education
    @Transactional
    public void deleteEducation(Integer eduId) {

        UserEducation education = getEducationById(eduId);

        Integer profileId = education.getUserProfile().getProfileId();

        repo.delete(education);

        // Generate updated AI insights after transaction commits
        eventPublisher.publish(profileId);
    }

    // Find education by ID
    @Transactional(readOnly = true)
    public UserEducationdto findEducationById(Integer educationId) {

        UserEducation education = getEducationById(educationId);

        UserEducationdto dto = new UserEducationdto();

        BeanUtils.copyProperties(education, dto);

        return dto;
    }

    // Find profile ID using education ID
    @Transactional(readOnly = true)
    public Integer findUserProfileIdByEducationId(Integer educationId) {

        UserEducation education = getEducationById(educationId);

        return education.getUserProfile().getProfileId();
    }

    // Find profile using education ID
    @Transactional(readOnly = true)
    public UserProfile findUserProfileByEducationId(Integer educationId) {

        UserEducation education = getEducationById(educationId);

        return education.getUserProfile();
    }

    // Common method to fetch education safely
    private UserEducation getEducationById(Integer educationId) {

        return repo.findById(educationId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Education not found with ID: " + educationId
                        ));
    }
}
