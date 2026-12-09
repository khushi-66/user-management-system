package com.isrdc.services;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isrdc.entities.LoginAttempts;
import com.isrdc.entities.User;
import com.isrdc.repos.LoginAttemptsRepo;
import com.isrdc.repos.UserRepo;
@Service
public class LoginAttemptsService {

	@Autowired
	private LoginAttemptsRepo repo;
	
	@Autowired
	private UserRepo userRepo;
	
	public Long failedLoginAttempts(String email) {
		long failedCount =
			    repo
			    .countByEmailIgnoreCaseAndStatusIgnoreCaseAndAttemptTimeAfter(
			        email,
			        "FAILED",
			        LocalDateTime.now().minusMinutes(15)
			    );
		
		return failedCount;
	}
	
	
	public void saveAttempt(
	        String email,
	        String ipAddress,
	        Integer userId,
	        String status,
	        String failureReason,
	        String userAgent) {

	    LoginAttempts attempt = new LoginAttempts();

	    attempt.setEmail(email);
	    attempt.setIpAddress(ipAddress);
	    attempt.setStatus(status);
	    attempt.setFailureReason(failureReason);
	    attempt.setAttemptTime(LocalDateTime.now());

	    // User relationship
	    if (userId != null) {
	        User user = userRepo.findById(userId).orElse(null);
	        attempt.setUser(user);
	    }

	    // Browser and device details
	    attempt.setBrowserName(getBrowserName(userAgent));
	    attempt.setDeviceName(getDeviceName(userAgent));

	    repo.save(attempt);
	}
	
	public boolean isRateLimited(String email, String ipAddress) {

	    LocalDateTime after = LocalDateTime.now().minusMinutes(15);

	    long emailFailedCount =
	        repo.countByEmailIgnoreCaseAndStatusIgnoreCaseAndAttemptTimeAfter(
	            email, "FAILED", after
	        );

	    long ipFailedCount =
	        repo.countByIpAddressAndStatusIgnoreCaseAndAttemptTimeAfter(
	            ipAddress, "FAILED", after
	        );

	    return emailFailedCount >= 5 || ipFailedCount >= 20;
	}
	
	private String getBrowserName(String userAgent) {

	    if (userAgent == null) return "Unknown";

	    if (userAgent.contains("Edg")) return "Edge";
	    if (userAgent.contains("Chrome")) return "Chrome";
	    if (userAgent.contains("Firefox")) return "Firefox";
	    if (userAgent.contains("Safari")) return "Safari";

	    return "Unknown";
	}

	private String getDeviceName(String userAgent) {

	    if (userAgent == null) return "Unknown";

	    if (userAgent.contains("Android")) return "Android";
	    if (userAgent.contains("iPhone")) return "iPhone";
	    if (userAgent.contains("iPad")) return "iPad";
	    if (userAgent.contains("Windows")) return "Windows";
	    if (userAgent.contains("Mac")) return "Mac";
	    if (userAgent.contains("Linux")) return "Linux";

	    return "Unknown";
	}

}
