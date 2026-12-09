package com.isrdc.entities;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(
    name = "login_attempts",
    indexes = {
        @Index(name = "idx_login_email_time", columnList = "email, attempt_time"),
        @Index(name = "idx_login_ip_time", columnList = "ip_address, attempt_time"),
        @Index(name = "idx_login_status_time", columnList = "status, attempt_time")
    }
)
public class LoginAttempts {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer attemptId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = true)
    private User user;
    
    @Column(nullable = false)
    private String email;

    @Column(name = "ip_address")
    private String ipAddress;

    private String browserName;

    private String deviceName;

    // SUCCESS / FAILED / RATE_LIMITED
    @Column(nullable = false)
    private String status;

    // INVALID_PASSWORD / USER_NOT_FOUND / ACCOUNT_BLOCKED etc.
    private String failureReason;

    @Column(name = "attempt_time", nullable = false)
    private LocalDateTime attemptTime;

    
    
	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	public Integer getAttemptId() {
		return attemptId;
	}

	public void setAttemptId(Integer attemptId) {
		this.attemptId = attemptId;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getIpAddress() {
		return ipAddress;
	}

	public void setIpAddress(String ipAddress) {
		this.ipAddress = ipAddress;
	}

	public String getBrowserName() {
		return browserName;
	}

	public void setBrowserName(String browserName) {
		this.browserName = browserName;
	}

	public String getDeviceName() {
		return deviceName;
	}

	public void setDeviceName(String deviceName) {
		this.deviceName = deviceName;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public String getFailureReason() {
		return failureReason;
	}

	public void setFailureReason(String failureReason) {
		this.failureReason = failureReason;
	}

	public LocalDateTime getAttemptTime() {
		return attemptTime;
	}

	public void setAttemptTime(LocalDateTime attemptTime) {
		this.attemptTime = attemptTime;
	}

    
    
}