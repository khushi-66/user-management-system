package com.isrdc.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isrdc.dtos.UserEducationdto;
import com.isrdc.entities.UserEducation;
import com.isrdc.repos.UserEducationRepo;

@Service
public class UserEducationService {

    @Autowired
    private UserEducationRepo repo;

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
}


