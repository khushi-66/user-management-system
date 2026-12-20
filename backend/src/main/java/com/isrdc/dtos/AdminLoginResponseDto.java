package com.isrdc.dtos;

import java.time.LocalDateTime;
import java.util.List;

public class AdminLoginResponseDto {
private Integer adminId;
private String username;
private String token;
private String emailVerificationStatus;
private String phoneVerificationStatus;
private LocalDateTime lastLogin;
private String role;
private String accountStatus;
private String responseMsg;
private String status;
private UserProfileDto userProfile;
private long unreadNotifications;
private List<UserEducationdto> userEducations;
private String email;
private String phone;
private Integer logId;
private Double profilePercentage;
private LocalDateTime loginTime;
private long activeUsers;
private long totalUsers;
private long blockedUsers;
private long inActiveUsers;
private long deletedUsers;
private long loggedInUsers;
private long unReadContactMessageCount;

private Boolean passwordChangeRequired;



public Boolean getPasswordChangeRequired() {
	return passwordChangeRequired;
}

public void setPasswordChangeRequired(Boolean passwordChangeRequired) {
	this.passwordChangeRequired = passwordChangeRequired;
}

public long getUnReadContactMessageCount() {
	return unReadContactMessageCount;
}

public void setUnReadContactMessageCount(long unReadContactMessageCount) {
	this.unReadContactMessageCount = unReadContactMessageCount;
}

public long getActiveUsers() {
	return activeUsers;
}

public void setActiveUsers(long activeUsers) {
	this.activeUsers = activeUsers;
}

public long getTotalUsers() {
	return totalUsers;
}

public void setTotalUsers(long totalUsers) {
	this.totalUsers = totalUsers;
}

public long getBlockedUsers() {
	return blockedUsers;
}

public void setBlockedUsers(long blockedUsers) {
	this.blockedUsers = blockedUsers;
}

public long getInActiveUsers() {
	return inActiveUsers;
}

public void setInActiveUsers(long inActiveUsers) {
	this.inActiveUsers = inActiveUsers;
}

public long getDeletedUsers() {
	return deletedUsers;
}

public void setDeletedUsers(long deletedUsers) {
	this.deletedUsers = deletedUsers;
}

public long getLoggedInUsers() {
	return loggedInUsers;
}

public void setLoggedInUsers(long loggedInUsers) {
	this.loggedInUsers = loggedInUsers;
}

public LocalDateTime getLoginTime() {
	return loginTime;
}

public void setLoginTime(LocalDateTime loginTime) {
	this.loginTime = loginTime;
}

public Double getProfilePercentage() {
    return profilePercentage;
}

public void setProfilePercentage(Double profilePercentage) {
    this.profilePercentage = profilePercentage;
}
public Integer getAdminId() {
	return adminId;
}
public void setAdminId(Integer adminId) {
	this.adminId = adminId;
}


public String getUsername() {
	return username;
}

public void setUsername(String username) {
	this.username = username;
}

public String getToken() {
	return token;
}
public void setToken(String token) {
	this.token = token;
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
public LocalDateTime getLastLogin() {
	return lastLogin;
}
public void setLastLogin(LocalDateTime lastLogin) {
	this.lastLogin = lastLogin;
}
public String getRole() {
	return role;
}
public void setRole(String role) {
	this.role = role;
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
public long getUnreadNotifications() {
	return unreadNotifications;
}
public void setUnreadNotifications(long unreadNotifications) {
	this.unreadNotifications = unreadNotifications;
}
public List<UserEducationdto> getUserEducations() {
	return userEducations;
}
public void setUserEducations(List<UserEducationdto> userEducations) {
	this.userEducations = userEducations;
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
public Integer getLogId() {
	return logId;
}
public void setLogId(Integer logId) {
	this.logId = logId;
}




}
