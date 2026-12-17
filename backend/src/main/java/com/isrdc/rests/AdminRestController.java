package com.isrdc.rests;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.isrdc.dtos.RoleDto;
import com.isrdc.dtos.SortingUserDto;
import com.isrdc.dtos.UserDto;
import com.isrdc.services.ActivityService;
import com.isrdc.services.AdminService;
import com.isrdc.services.NotificationService;
import com.isrdc.services.RoleService;
import com.isrdc.services.UserService;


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

@PostMapping("/Block-account/{userId}")
public ResponseEntity<?>blockUser( @PathVariable("userId") Integer userId){
	System.out.println("block-account api called");
	adminServ.BlockUser(userId);
	UserDto user=userServ.findUserById(userId);
	notServ.createNotification(userId, "Account Blocked Successfully","Your account has been Blocked. Thank you for being a part of our platform. We're sorry to see you go!");
	 notServ.createAdminNotification(
		        "User Account Blocked",
		       user.getName() + " carrerpiolet account has permanently Blocked."
		    );
	  RoleDto role=roleServ.getRoleByUserId(user.getUserId());
//	  if (role.getName().equalsIgnoreCase("ADMIN")) {
//		    notServ.createAdminNotification(
//		        "Admin Account Blocked",
//		        user.getName() + " (Admin) has successfully deleted their CareerPilot AI account."
//		    );
//		}
	System.out.println("block-account api ended");
	return ResponseEntity.ok(Map.of(
    		
			 "Message","oops sorry old password are not verified successfully",
    		"Status","success"
    		));
             
}


@PostMapping("/delete-useraccount/{userId}")
public ResponseEntity<?>deleteUser( @PathVariable("userId") Integer userId){
	System.out.println("delete-account api called");
	adminServ.deleteUser(userId);
	UserDto user=userServ.findUserById(userId);
	notServ.createNotification(userId, "Account Deleted Successfully","Your account has been successfully deleted. Thank you for being a part of our platform. We're sorry to see you go!");
	actServ.createActivity(userId, "Your account deletion request was successfully processed. Your account has been deactivated and access to your account is no longer available", "Account Deletion");
	  notServ.createAdminNotification(
		        "User Account Deleted",
		       user.getName() + " has permanently deleted their CareerPilot AI account."
		    );
	  RoleDto role=roleServ.getRoleByUserId(user.getUserId());
	  if (role.getName().equalsIgnoreCase("ADMIN")) {
		    notServ.createAdminNotification(
		        "Admin Account Deleted",
		        user.getName() + " (Admin) has successfully deleted their CareerPilot AI account."
		    );
		}
	System.out.println("delete-account api ended");
	return ResponseEntity.ok(Map.of(
    		
			 "Message","oops sorry old password are not verified successfully",
    		"Status","success"
    		));
             
}

}
