package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;

import java.util.List;
import java.util.Map;
import java.util.Set;

import org.jspecify.annotations.Nullable;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.isrdc.dtos.SortingUserDto;
import com.isrdc.dtos.UserDto;
import com.isrdc.dtos.UserProfileDto;
import com.isrdc.dtos.UserProfileDto;
import com.isrdc.entities.LoginHistory;
import com.isrdc.entities.Role;
import com.isrdc.entities.Token;
import com.isrdc.entities.User;
import com.isrdc.entities.UserProfile;
import com.isrdc.exceptions.RoleNotFoundException;
import com.isrdc.repos.LoginHistoryRepo;
import com.isrdc.repos.RoleRepo;
import com.isrdc.repos.TokenRepo;
import com.isrdc.repos.UserRepo;
import com.isrdc.utils.EmailSender;
import com.isrdc.utils.TokenGenerator;

@Service
public class AdminService {
@Autowired
private UserRepo repo;
@Autowired
private PasswordEncoder passwordEncoder;
@Autowired
private LoginHistoryRepo logRepo;
@Autowired
private RoleRepo roleRepo;
@Autowired
private TokenGenerator tokGen;
@Autowired
private TokenRepo tokRepo;
@Autowired
private EmailSender sender;


@Transactional
public void signupByAdmin(UserDto dto, UserProfileDto profile) {

    // Check duplicate email
    if (repo.findByEmail(dto.getEmail()) != null) {
        throw new RuntimeException("Email is already registered.");
    }

    // Check duplicate phone
    if (repo.findByPhone(dto.getPhone()) != null) {
        throw new RuntimeException("Phone number is already registered.");
    }

    User user = new User();

    Role role = roleRepo.findByName("USER");

    if (role == null) {
        throw new RoleNotFoundException("Role not found");
    }

    // Generate email verification token
    String token = tokGen.generateToken();

    Token tokenObj = new Token();
    tokenObj.setToken(token);
    tokenObj.setExpiryTime(LocalDateTime.now().plusHours(24));
    tokenObj.setTokenType("EMAIL_VERIFICATION");
    // Copy user details
    BeanUtils.copyProperties(dto, user);

    // Encode temporary password
    user.setPassword(passwordEncoder.encode(dto.getPassword()));

    user.setRole(role);

    // Initial account status
    user.setStatus("INACTIVE");
    user.setEmailVerificationStatus("PENDING");
    user.setPhoneVerificationStatus("UNVERIFIED");
    user.setPasswordChangeRequired(true);

    // Create user profile even if optional fields are empty
    UserProfile userprofile = new UserProfile();

    if (profile != null) {
        BeanUtils.copyProperties(profile, userprofile);
    }

    user.setUserProfile(userprofile);
    userprofile.setUser(user);
    userprofile.setProfileUrl(null);

    // Set token relationship
    tokenObj.setUser(user);
    user.setToken(tokenObj);

    // Save user and token
    repo.save(user);

    // Send verification email
    sender.sendVerificationMail(
        dto.getEmail(),
        dto.getName(),
        token
    );
}




@Transactional
public void deleteUser(Integer userId) {

    User user = repo.findById(userId)
            .orElseThrow(() ->
                new RuntimeException("User not found with ID: " + userId)
            );

    user.setStatus("DELETED");

    repo.save(user);
}

public  void  BlockUser(Integer userId) {
	 User user = repo.findById(userId)
	            .orElseThrow(() ->
	                new RuntimeException("User not found with ID: " + userId)
	            );
	if(user != null) {
		user.setStatus("BLOCKED");
		repo.save(user);
	}
	
}

@Transactional
public void bulkDeleteUsers(List<Integer> userIds) {

    Set<Integer> uniqueUserIds = new HashSet<>(userIds);

    if (uniqueUserIds.contains(null)) {
        throw new IllegalArgumentException("User ID cannot be null.");
    }

    // Fetch all selected users
    List<User> users = repo.findAllById(uniqueUserIds);

    // Validate whether all users exist
    if (users.size() != uniqueUserIds.size()) {
        throw new RuntimeException("Some selected users were not found.");
    }

    // Update status
    for (User user : users) {
        user.setStatus("DELETED");
    }

    repo.saveAll(users);
}

public  void  unBlockUser(Integer userId) {
	 User user = repo.findById(userId)
	            .orElseThrow(() ->
	                new RuntimeException("User not found with ID: " + userId)
	            );
	if(user != null) {
		user.setStatus("ACTIVE");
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
	
	
	public Page<SortingUserDto> paginationSorting(
        Integer pageNo,
        String search,
        String sortBy,
        String sortDirection) {

    // Default sorting
    if (sortBy == null || sortBy.isBlank()) {
        sortBy = "createdAt";
    }

    if (sortDirection == null || sortDirection.isBlank()) {
        sortDirection = "DESC";
    }

    // Validate sorting direction
    if (!sortDirection.equalsIgnoreCase("ASC")
            && !sortDirection.equalsIgnoreCase("DESC")) {

        throw new IllegalArgumentException("Invalid sort direction");
    }

    // Validate sorting field
    if (!java.util.Set.of(
            "name", "email", "profession", "createdAt"
    ).contains(sortBy)) {

        throw new IllegalArgumentException("Invalid sorting field");
    }

    // Profession belongs to UserProfile entity
    String sortProperty = sortBy.equals("profession")
            ? "userProfile.profession"
            : sortBy;

    // Create Sort
    Sort sort = sortDirection.equalsIgnoreCase("ASC")
            ? Sort.by(sortProperty).ascending()
            : Sort.by(sortProperty).descending();

    // Create Pageable
    Pageable pageable = PageRequest.of(
            pageNo == null ? 0 : pageNo,
            5,
            sort
    );

    // Search keyword
    String keyword = (search == null || search.isBlank())
            ? null
            : search.trim();

    // Only USER role (roleId = 2)
    Page<User> userPage = repo.searchUsersByRole(
            1,
            keyword,
            pageable
    );

    // Convert User to SortingUserDto
    List<SortingUserDto> userDtos = new ArrayList<>();

    for (User user : userPage.getContent()) {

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
        dto.setRole(user.getRole().getName());
        userDtos.add(dto);
    }

    return new PageImpl<>(
            userDtos,
            pageable,
            userPage.getTotalElements()
    );
}

}
