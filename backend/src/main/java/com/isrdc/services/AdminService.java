package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.jspecify.annotations.Nullable;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.isrdc.dtos.SortingUserDto;
import com.isrdc.dtos.UserDto;
import com.isrdc.entities.LoginHistory;
import com.isrdc.entities.User;
import com.isrdc.entities.UserProfile;
import com.isrdc.repos.LoginHistoryRepo;
import com.isrdc.repos.UserRepo;

@Service
public class AdminService {
@Autowired
private UserRepo repo;
@Autowired
private LoginHistoryRepo logRepo;

@Transactional
public  void  deleteUser(Integer userId) {
	com.isrdc.entities.User  user=repo.findById(userId).get();
	if(user != null) {
		user.setStatus("DELETED");
		repo.save(user);
	}
	
}

public  void  BlockUser(Integer userId) {
	com.isrdc.entities.User  user=repo.findById(userId).get();
	if(user != null) {
		user.setStatus("BLOCKED");
		repo.save(user);
	}
	
}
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
	
	
	public   Page<SortingUserDto> paginationSorting (Integer pageNo,String search,String sortBy,String sortDirection ) {
		  if (sortBy == null || sortBy.isBlank()) {
	            sortBy = "createdAt";
	        }

	        if (sortDirection == null || sortDirection.isBlank()) {
	            sortDirection = "DESC";
	        }

	        // Validate sorting direction
	        if (!sortDirection.equalsIgnoreCase("ASC")
	                && !sortDirection.equalsIgnoreCase("DESC")) {
	            throw new IllegalArgumentException(
	                    "Invalid sort direction"
	            );
	        }

	        // Validate sorting field
	        if (!java.util.Set.of(
	                "name", "email", "profession", "createdAt"
	        ).contains(sortBy)) {
	            throw new IllegalArgumentException(
	                    "Invalid sorting field"
	            );
	        }

	        // Create Sort
	        Sort sort = sortDirection.equalsIgnoreCase("ASC")
	                ? Sort.by(sortBy).ascending()
	                : Sort.by(sortBy).descending();

	        // Create Pageable
	        Pageable pageable = PageRequest.of(
	                pageNo == null ? 0 : pageNo,
	                5,
	                sort
	        );

	        // Searching + Pagination + Sorting
	        Page<User> userPage;

	        if (search == null || search.isBlank()) {
	            userPage = repo.findAll(pageable);
	        } else {
	            String keyword = search.trim();

	            userPage =
	                    repo.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrUserProfile_ProfessionContainingIgnoreCase
	                    (keyword, keyword, keyword, pageable);
	        }
	        
	        
		List<SortingUserDto>userdtos=new ArrayList<>();
		for(User user:userPage.getContent()) {
			 UserProfile profile = user.getUserProfile();

		        String profileUrl = null;
		        String profession = null;
		        Integer age = null;

		        if (profile != null) {
		            profileUrl = profile.getProfileUrl();
		            profession = profile.getProfession();
		            age = profile.getAge();
		        }

		        boolean isOnline = logRepo
		                .existsByUser_UserIdAndLogoutTimeIsNullAndLastActivityTimeAfter(
		                        user.getUserId(),
		                        LocalDateTime.now().minusMinutes(5)
		                );

		        SortingUserDto dto = new SortingUserDto();
		        dto.setUserId(user.getUserId());
		        dto.setName(user.getName());
		        dto.setEmail(user.getEmail());
		        dto.setPhone(user.getPhone());
		        dto.setCreatedAt(user.getCreatedAt());
		        dto.setUpdatedAt(user.getUpdatedAt());
		        dto.setLastloginAt(user.getLastloginAt());
		        dto.setStatus(user.getStatus());
		        dto.setEmailVerificationStatus(user.getEmailVerificationStatus());
		        dto.setPhoneVerificationStatus(user.getPhoneVerificationStatus());
               dto.setProfileUrl(profileUrl);
		        dto.setProfession(profession);
		        dto.setAge(age);
		        dto.setOnline(isOnline);
		        userdtos.add(dto);
			
		}
		
		return new PageImpl<>(
	            userdtos,
	            pageable,
	            userPage.getTotalElements()
	    );
	}

}
