package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isrdc.dtos.UserEducationdto;
import com.isrdc.dtos.UserProfileDto;
import com.isrdc.entities.UserEducation;
import com.isrdc.entities.UserProfile;
import com.isrdc.repos.UserEducationRepo;
import com.isrdc.repos.UserProfileRepo;

@Service
public class UserEducationService {

    @Autowired
    private UserEducationRepo repo;
    @Autowired
    private UserProfileRepo profileRepo;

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
    
    
    public void updateEducation(UserEducationdto dto,Integer educationId) {
        
        UserProfile profile = findUserProfileByEducationId( educationId);
             UserEducation education=repo.findById(educationId).get();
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
        	     education.setUserProfile(profile);
        repo.save(education);
          }
    
    public void saveEducation(UserEducationdto dto,Integer profileId) {
    	           
    	            UserProfile profile = profileRepo.findById(profileId)
    	                    .orElseThrow(() -> new RuntimeException("Profile not found"));
    	            
    	            	  UserEducation education=new UserEducation();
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
    	              }
    
    public void deleteEducation(Integer eduId) {
    	
    	      repo.deleteById(eduId);
    	      
    }
    
    public UserEducationdto findEducationById(Integer educationId) {
    	UserEducation education= repo.findById(educationId).get();
    	UserEducationdto dto=new UserEducationdto();
    	BeanUtils.copyProperties(education, dto);
    	return dto;
    }
    
    
    public Integer findUserProfileIdByEducationId(Integer educationId) {
    	     Integer profileId = repo.findById(educationId).get().getUserProfile().getProfileId();
    	    
    	     return profileId;
    	
    }
    
    public UserProfile findUserProfileByEducationId(Integer educationId) {
	     UserProfile profile = repo.findById(educationId).get().getUserProfile();
	    
	     return profile;
	
} 
}


