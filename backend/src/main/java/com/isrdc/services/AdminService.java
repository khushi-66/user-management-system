package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.Map;

import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isrdc.entities.LoginHistory;
import com.isrdc.repos.LoginHistoryRepo;
import com.isrdc.repos.UserRepo;

@Service
public class AdminService {
@Autowired
private UserRepo repo;
@Autowired
private LoginHistoryRepo logRepo;

	public long UserCountByStatus(String status) {
		long count=repo.countByStatus(status);
		return count;
	}
	
	public long currentLoggedInUser() {
		long count=logRepo.countCurrentlyLoggedInUsers(
			    LocalDateTime.now().minusMinutes(5)
				);
		
		return count;
	}
	
	public long totalUsersCount() {
		long count=repo.count();
		return count;
	}

	public  Object getDashboardStatistics() {
		
		 return Map.of(
			        "totalUsers", totalUsersCount(),
			        "loggedInUsers", currentLoggedInUser(),
			        "activeUsers", UserCountByStatus("ACTIVE"),
			        "inActiveUsers",UserCountByStatus("INACTIVE"),
			        "blockedUsers", UserCountByStatus("BLOCKED"),
			        "deletedUsers", UserCountByStatus("DELETED")
			    );
	}

}
