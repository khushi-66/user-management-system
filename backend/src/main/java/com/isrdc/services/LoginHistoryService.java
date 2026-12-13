package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isrdc.entities.ActivityLog;
import com.isrdc.entities.LoginHistory;
import com.isrdc.entities.User;
import com.isrdc.repos.LoginHistoryRepo;
import com.isrdc.repos.UserRepo;

import jakarta.servlet.http.HttpServletRequest;
@Service
public class LoginHistoryService {
@Autowired
private LoginHistoryRepo repo;
@Autowired
private UserRepo userRepo;
@Autowired
private AuthService serv;
@Autowired
private ActivityService actServ;

	public void createLoginHistory(Integer id,String description,String action,HttpServletRequest req) {
		String userAgent=req.getHeader("User-Agent");
		User user=userRepo.findById(id).get();
		LoginHistory history=new LoginHistory();
		history.setLogoutTime(null);
		history.setLoginTime(LocalDateTime.now());
		history.setLastActivityTime(LocalDateTime.now());
		history.setIPaddress(req.getRemoteAddr());
		history.setBrowserName(serv.getBrowserName(userAgent));
		history.setDevicename(serv.getDeviceName(userAgent));
		history.setUser(user);
		repo.save(history);
	}
	
	public boolean updateLastActivity(Integer logId) {
boolean flag=false;
	    Optional<LoginHistory> optional = repo.findById(logId);

	    if (optional.isPresent()) {

	        LoginHistory history = optional.get();

	        // Update only if session is not logged out
	        if (history.getLogoutTime() == null) {

	            history.setLastActivityTime(LocalDateTime.now());

	            repo.save(history);
	            flag=true;
	        }
	    }
	    return flag;
	}
	
	public void setLogoutTime(Integer logId) {
		LoginHistory loginHistory= repo.findById(logId).get();
		System.out.println("after logid userId fetched =  "+loginHistory.getUser().getUserId());
		Integer userId=loginHistory.getUser().getUserId();
		loginHistory.setLogoutTime(LocalDateTime.now());
		actServ.createActivity(userId, "You logged out successfully from the system.", "Logout");
		repo.save(loginHistory);
		
	}

}
