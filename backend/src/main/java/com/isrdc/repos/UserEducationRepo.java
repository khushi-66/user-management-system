package com.isrdc.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.isrdc.entities.UserEducation;

public interface UserEducationRepo extends JpaRepository<UserEducation, Integer>{
	 List<UserEducation> findByUserProfile_ProfileId(Integer profileId);
}
