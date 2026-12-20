package com.isrdc.dtos;

import java.util.List;

public class AdminCreateUserDto {

    private UserDto user;
    private UserProfileDto userProfile;
    private List<UserEducationdto> educations;
    
	public UserDto getUser() {
		return user;
	}
	public void setUser(UserDto user) {
		this.user = user;
	}
	public UserProfileDto getUserProfile() {
		return userProfile;
	}
	public void setUserProfile(UserProfileDto userProfile) {
		this.userProfile = userProfile;
	}
	public List<UserEducationdto> getEducations() {
		return educations;
	}
	public void setEducations(List<UserEducationdto> educations) {
		this.educations = educations;
	}

    
}
