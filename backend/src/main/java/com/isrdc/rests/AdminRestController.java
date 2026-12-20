package com.isrdc.rests;

import org.springframework.http.MediaType;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.isrdc.dtos.AdminCreateUserDto;
import com.isrdc.dtos.RoleDto;
import com.isrdc.dtos.SortingUserDto;
import com.isrdc.dtos.UserDto;
import com.isrdc.dtos.UserEducationdto;
import com.isrdc.dtos.UserProfileDto;
import com.isrdc.exceptions.SignupFailedException;
import com.isrdc.services.ActivityService;
import com.isrdc.services.AdminService;
import com.isrdc.services.AuthService;
import com.isrdc.services.NotificationService;
import com.isrdc.services.RoleService;
import com.isrdc.services.UserEducationService;
import com.isrdc.services.UserProfileService;
import com.isrdc.services.UserService;

import jakarta.validation.Valid;


@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class AdminRestController {
@Autowired
private AdminService adminServ;
@Autowired
private NotificationService notServ;
@Autowired
private UserService userServ;
@Autowired
private ActivityService actServ;
@Autowired
private RoleService roleServ;
@Autowired
private PasswordEncoder passenc;
@Autowired
private AuthService authServ;
@Autowired
private UserEducationService eduServ;;
@Autowired
private UserProfileService profileServ;
@PostMapping(
    value = "/admin-signup-user",
    consumes = MediaType.MULTIPART_FORM_DATA_VALUE
)
public ResponseEntity<?> AdminsignUp(
        @RequestPart("user") AdminCreateUserDto user,
        @RequestPart(value = "photo", required = false) MultipartFile photo) {

    if (user == null || user.getUser() == null) {
        throw new SignupFailedException("User details are required.");
    }

    UserDto userdto = user.getUser();

    UserProfileDto userprofile = user.getUserProfile();

    List<UserEducationdto> educationList = user.getEducations();

    // Mandatory fields validation
    if (userdto.getName() == null || userdto.getName().isBlank()
            || userdto.getEmail() == null || userdto.getEmail().isBlank()
            || userdto.getPhone() == null || userdto.getPhone().isBlank()
            || userdto.getPassword() == null || userdto.getPassword().isBlank()) {

        throw new SignupFailedException(
                "Name, email, phone and password are required."
        );
    }

    // Optional profile
    if (userprofile == null) {
        userprofile = new UserProfileDto();
    }

    // Create user and user profile
adminServ.signupByAdmin(userdto, userprofile);

    UserDto signuppedUser = userServ.findUser(userdto.getEmail());

    // Optional photo upload
    if (photo != null && !photo.isEmpty()) {
        try {
            profileServ.uploadProfilePhoto(signuppedUser.getUserId(), photo);
        } catch (IOException e) {
            throw new SignupFailedException("Unable to upload profile photo.");
        }
    }

    // Optional education
    if (educationList != null && !educationList.isEmpty()) {

        for (UserEducationdto dto : educationList) {

            eduServ.saveEducation(dto, signuppedUser.getUserId());
        }
    }

    // User notification
    notServ.createNotification(
            signuppedUser.getUserId(),
            "Verify Your Email Address",
            "Welcome to CareerPilot AI! Your account has been created by an administrator. "
            + "Please verify your email address to activate your account. "
            + "After your first login, you must change your temporary password "
            + "and verify your registered mobile number."
    );

    // Admin notification
    notServ.createAdminNotification(
            "New User Created",
            signuppedUser.getName()
            + " has been added by the administrator. An email verification link has been sent."
    );

    // User activity
    actServ.createActivity(
            signuppedUser.getUserId(),
            "Your account has been created by the administrator. Please verify your email to activate your account.",
            "Account Created"
    );

    return ResponseEntity.ok(Map.of(
            "status", "success",
            "message", "User account created successfully. Verification email has been sent."
    ));
}


@GetMapping("/manage-users")
public ResponseEntity<?>fetchUsers(
		  @RequestParam(defaultValue = "0")
		    int page,

		    @RequestParam(required = false)
		    String search,

		    @RequestParam(required = false)
		    String sortBy,

		    @RequestParam(required = false)
		    String sortDirection
		){
	Page<SortingUserDto>users=adminServ.paginationSorting(page, search, sortBy, sortDirection);
	return ResponseEntity.ok(Map.of(
		    "status", "success",
		    "users", users.getContent(),
		    "currentPage", users.getNumber(),
		    "totalPages", users.getTotalPages(),
		    "totalElements", users.getTotalElements(),
		    "hasNext", users.hasNext(),
		    "hasPrevious", users.hasPrevious(),
		    "message", "Users fetched successfully"
		));
}

@PostMapping("/block-account/{userId}")
public ResponseEntity<?> blockUser(@PathVariable Integer userId) {

    adminServ.BlockUser(userId);

    UserDto user = userServ.findUserById(userId);

    // User Notification
    notServ.createNotification(
        userId,
        "Account Restricted",
        "Your CareerPilot AI account has been blocked by the administrator. " +
        "You are currently unable to access your account. " +
        "Please contact support for further assistance."
    );

    // Admin Notification
    notServ.createAdminNotification(
        "User Account Blocked",
        "The account of " + user.getName() +
        " has been successfully blocked by the administrator."
    );

    return ResponseEntity.ok(Map.of(
        "message", "User account has been successfully blocked.",
        "status", "success"
    ));
}

@PostMapping("/unblock-account/{userId}")
public ResponseEntity<?> unblockUser(@PathVariable Integer userId) {

    adminServ.unBlockUser(userId);

    UserDto user = userServ.findUserById(userId);

    // User Notification
    notServ.createNotification(
        userId,
        "Account Access Restored",
        "Your CareerPilot AI account has been successfully unblocked " +
        "by the administrator. You can now log in and access your account."
    );

    // Admin Notification
    notServ.createAdminNotification(
        "User Account Unblocked",
        "The account of " + user.getName() +
        " has been successfully unblocked by the administrator."
    );

    return ResponseEntity.ok(Map.of(
        "message", "User account has been successfully unblocked.",
        "status", "success"
    ));
}




@PostMapping("/delete-users")
public ResponseEntity<?> bulkDeleteUsers(
        @RequestBody List<Integer> userIds) {

    if (userIds == null || userIds.isEmpty()) {
        return ResponseEntity.badRequest().body(Map.of(
            "status", "error",
            "message", "Please select at least one user to delete."
        ));
    }

    // Remove duplicate IDs
    List<Integer> uniqueIds = userIds.stream()
            .distinct()
            .toList();

    // Delete users (soft delete)
    adminServ.bulkDeleteUsers(uniqueIds);

    for (Integer userId : uniqueIds) {

        UserDto user = userServ.findUserById(userId);

        // User notification
        notServ.createNotification(
        	    userId,
        	    "Account Deactivated",
        	    "Your CareerPilot AI account has been deactivated by the administrator. You can no longer access your account."
        	);

        // User activity
        actServ.createActivity(
            userId,
            "Your account deletion request was successfully processed. Your account has been deactivated and access to your account is no longer available.",
            "Account Deletion"
        );

        // Admin notification
        notServ.createAdminNotification(
            "User Account Deleted",
            user.getName() + " has been deactivated by the administrator."
        );

        // Admin-specific notification
        RoleDto role = roleServ.getRoleByUserId(user.getUserId());

        if (role != null && role.getName().equalsIgnoreCase("ADMIN")) {

            notServ.createAdminNotification(
                "Admin Account Deleted",
                user.getName() + " (Admin) has been deactivated by the administrator."
            );

        }
    }

    return ResponseEntity.ok(Map.of(
        "status", "success",
        "message", uniqueIds.size() + " user accounts have been successfully deleted.",
        "deletedCount", uniqueIds.size()
    ));
}

@PostMapping("/delete-useraccount/{userId}")
public ResponseEntity<?> deleteUser(@PathVariable Integer userId) {

    // 1. Update user status to DELETED
    adminServ.deleteUser(userId);

    // 2. Fetch user details
    UserDto user = userServ.findUserById(userId);

    // 3. User notification
    notServ.createNotification(
        userId,
        "Account Deactivated",
        "Your CareerPilot AI account has been deactivated by the administrator. You can no longer access your account."
    );

    // 4. User activity
    actServ.createActivity(
        userId,
        "Your account has been deactivated by the administrator. You can no longer access your account.",
        "Account Deactivation"
    );

    // 5. Admin notification
    notServ.createAdminNotification(
        "User Account Deactivated",
        user.getName() + " has been deactivated by the administrator."
    );

    // 6. Check whether the user is an admin
    RoleDto role = roleServ.getRoleByUserId(user.getUserId());

    if (role != null && role.getName() != null
            && role.getName().equalsIgnoreCase("ADMIN")) {

        notServ.createAdminNotification(
            "Admin Account Deactivated",
            user.getName() + " (Admin) has been deactivated by the administrator."
        );
    }

    // 7. Success response
    return ResponseEntity.ok(Map.of(
        "status", "success",
        "message", "User account has been successfully deactivated."
    ));
}


//Admin updates user's email without OTP
@PutMapping("/admin/update-user-email/{userId}")
public ResponseEntity<?> updateUserEmail(
     @PathVariable Integer userId,
     @RequestBody Map<String, String> request) {

 String email = request.get("email");

 if (email == null || email.isBlank()) {
     return ResponseEntity.badRequest()
             .body(Map.of("status", "failed",
                     "message", "Email is required"));
 }

 if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
     return ResponseEntity.badRequest()
             .body(Map.of("status", "failed",
                     "message", "Invalid email format"));
 }

 userServ.adminUpdateEmail(userId, email);

 return ResponseEntity.ok(
         Map.of("status", "success",
                "message", "User email updated successfully")
 );
}


//Admin updates user's phone without OTP
@PutMapping("/admin/update-user-phone/{userId}")
public ResponseEntity<?> updateUserPhone(
     @PathVariable Integer userId,
     @RequestBody Map<String, String> request) {

 String phone = request.get("phone");

 if (phone == null || phone.isBlank()) {
     return ResponseEntity.badRequest()
             .body(Map.of("status", "failed",
                     "message", "Phone number is required"));
 }

 if (!phone.matches("^[0-9]{10}$")) {
     return ResponseEntity.badRequest()
             .body(Map.of("status", "failed",
                     "message", "Enter a valid 10-digit phone number"));
 }

 userServ.adminUpdatePhone(userId, phone);

 return ResponseEntity.ok(
         Map.of("status", "success",
                "message", "User phone updated successfully")
 );
}

}
