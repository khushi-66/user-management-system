package com.isrdc.dtos;

import java.time.LocalDateTime;
import java.util.List;

import com.isrdc.entities.AI_Insights;
public class LoginResponseDto {
	private Boolean passwordChangeRequired;
	private Integer userId;
	private String role;
	private String username;
	private String accountStatus;
	private String responseMsg;
	private String status;
	private UserProfileDto userProfile;
	private long unreadNotifications;
	private List<UserEducationdto> userEducations;
	private String emailVerificationStatus ;
	private String phoneVerificationStatus ;
	private String email;
	private String phone;
	private LocalDateTime lastLogin;
	private String token;
	private Integer logId;
	private AI_InsightsDto aiResp;
	private LocalDateTime loginTime;
	
	
	public Boolean getPasswordChangeRequired() {
		return passwordChangeRequired;
	}
	public void setPasswordChangeRequired(Boolean passwordChangeRequired) {
		this.passwordChangeRequired = passwordChangeRequired;
	}
	public LocalDateTime getLoginTime() {
		return loginTime;
	}
	public void setLoginTime(LocalDateTime loginTime) {
		this.loginTime = loginTime;
	}
	public AI_InsightsDto getAiResp() {
		return aiResp;
	}
	public void setAiResp(AI_InsightsDto aiResp) {
		this.aiResp = aiResp;
	}
	public String getEmailVerificationStatus() {
		return emailVerificationStatus;
	}
	public void setEmailVerificationStatus(String emailVerificationStatus) {
		this.emailVerificationStatus = emailVerificationStatus;
	}
	public String getPhoneVerificationStatus() {
		return phoneVerificationStatus;
	}
	public void setPhoneVerificationStatus(String phoneVerificationStatus) {
		this.phoneVerificationStatus = phoneVerificationStatus;
	}
	public List<UserEducationdto> getUserEducations() {
		return userEducations;
	}
	public void setUserEducations(List<UserEducationdto> userEducations) {
		this.userEducations = userEducations;
	}
	public long getUnreadNotifications() {
		return unreadNotifications;
	}
	public void setUnreadNotifications(long unreadNotifications) {
		this.unreadNotifications = unreadNotifications;
	}
	public Integer getLogId() {
		return logId;
	}
	public void setLogId(Integer logId) {
		this.logId = logId;
	}
	public Integer getUserId() {
		return userId;
	}
	public void setUserId(Integer userId) {
		this.userId = userId;
	}
	public String getRole() {
		return role;
	}
	public void setRole(String role) {
		this.role = role;
	}
	
	public LocalDateTime getLastLogin() {
		return lastLogin;
	}
	public void setLastLogin(LocalDateTime lastLogin) {
		this.lastLogin = lastLogin;
	}
	public String getUsername() {
		return username;
	}
	public void setUsername(String username) {
		this.username = username;
	}
	public String getAccountStatus() {
		return accountStatus;
	}
	public void setAccountStatus(String accountStatus) {
		this.accountStatus = accountStatus;
	}
	public String getResponseMsg() {
		return responseMsg;
	}
	public void setResponseMsg(String responseMsg) {
		this.responseMsg = responseMsg;
	}
	public String getStatus() {
		return status;
	}
	public void setStatus(String status) {
		this.status = status;
	}
	public UserProfileDto getUserProfile() {
		return userProfile;
	}
	public void setUserProfile(UserProfileDto userProfile) {
		this.userProfile = userProfile;
	}
	
	public String getEmail() {
		return email;
	}
	public void setEmail(String email) {
		this.email = email;
	}
	public String getPhone() {
		return phone;
	}
	public void setPhone(String phone) {
		this.phone = phone;
	}
	public String getToken() {
		return token;
	}
	public void setToken(String token) {
		this.token = token;
	}
	
	

}
