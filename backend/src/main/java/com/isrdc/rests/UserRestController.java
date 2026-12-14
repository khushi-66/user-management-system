package com.isrdc.rests;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.isrdc.dtos.LoginHistoryDto;
import com.isrdc.dtos.LoginResponseDto;
import com.isrdc.dtos.RoleDto;
import com.isrdc.dtos.UserDto;
import com.isrdc.dtos.UserEducationdto;
import com.isrdc.dtos.UserProfileDto;
import com.isrdc.services.ActivityService;
import com.isrdc.services.AdminService;
import com.isrdc.services.AuthService;
import com.isrdc.services.NotificationService;
import com.isrdc.services.OTPService;
import com.isrdc.services.RoleService;
import com.isrdc.services.UserEducationService;
import com.isrdc.services.UserProfileService;
import com.isrdc.services.UserService;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class UserRestController {
	@Autowired
	private UserEducationService eduServ;
   @Autowired 
   private UserService userServ;
   @Autowired
   private NotificationService notServ;
   @Autowired
   private AdminService adminServ;
   @Autowired
   private ActivityService actServ;
   @Autowired
	private OTPService otpserv;
   @Autowired
   private RoleService roleServ;
   @Autowired
   private UserProfileService profileServ;
   
	@DeleteMapping("/delete-account/{userId}")
	public ResponseEntity<?>deleteUser( @PathVariable("userId") Integer userId){
		System.out.println("delete-account api called");
		userServ.deleteUser(userId);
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
	
	
	 @GetMapping("/send-otp-updatephone")
		public String sendPhoneOTP(@RequestParam("phone")String phone,@RequestParam("userId")Integer userId) {
			otpserv.sendOTP(phone);
			userServ.updatePhone(userId,phone);
			 return "OTP sent Successfully.........";
		}
	 
	 
		@GetMapping("/verify-otp-updatePhone/{id}")
		public ResponseEntity<?> updatePhone(@RequestParam String phone,@PathVariable("id") Integer id, @RequestParam String otp) {
		boolean isVerifiedOTP=	otpserv.verify(phone,otp);
		System.out.println(isVerifiedOTP);
		if(isVerifiedOTP) {
			userServ.updatePhoneVerificationStatus(id);
		
		return  ResponseEntity.ok(
					((Map.of(
							 "status","success","msg","OTP verified Successfully"))
					)	);
		}
		return  ResponseEntity.ok(
				((Map.of(
						 "status","unsuccess","msg","phone is not updated Successfully"))
				)	);
		
		}
	 
	 
	 
	 @GetMapping("/verify-update-email")
	  public void verifyEmailToken(
			@RequestParam String token,
			@RequestParam("email")String email,
			@RequestParam("userId") Integer userId,
			HttpServletResponse res)
			throws IOException
	 {
		 try {
			 String isEmailVerified= userServ.verifyUpdateEmail(token);
			 if(isEmailVerified == "verified-email") {
				 userServ.updateEmailVerificationStatus(userId);
				}
				String location="http://localhost:5173/"+isEmailVerified;
				res.sendRedirect(location);
		  
		 }catch(Exception e){
			 e.printStackTrace();
		 }
		 }
	 
	
		
	 @PostMapping("/send-update-email")
	  public ResponseEntity<?> sendVerficationEmail(
			@Valid @RequestBody UserDto dto)
			throws IOException
	 {
		
		 try {
			 
				  userServ.SendVerificationMail(dto.getEmail(), dto.getUserId());
				 userServ.updateEmail(dto.getUserId(), dto.getEmail());
				  
		 }catch(Exception e){
			 e.printStackTrace();
		 }
		long count= notServ.unReadNotificationCount(dto.getUserId(), "no");
		 return ResponseEntity.ok(Map.of(
				  "status","success",
				  "message","email sent successfully",
				  "unReadNotifications",count
				  ));
		
	  }

	 
	 @GetMapping("/get-user/{userId}/{logId}")
	 public ResponseEntity<?> getUser(@PathVariable("userId") Integer userId,@PathVariable("logId") Integer logId){
		
		  UserDto userdto=   userServ.findUserById(userId);
		  
		  if(userdto != null) {
			  RoleDto roledto = roleServ.getRoleByUserId(userId);
	          System.out.println("roledto fetching end");
	         //      response preparing
	        System.out.println("unReadNotifications count "+notServ.unReadNotificationCount(userId, "no"));
	          UserProfileDto userProfiledto=profileServ.findUserProfile(userId);
 List<UserEducationdto>educations=eduServ.fetchAllEducation(userProfiledto.getProfileId());
	  LoginResponseDto response=new LoginResponseDto();
	         response.setPhoneVerificationStatus(userdto.getPhoneVerificationStatus());
	         response.setEmailVerificationStatus(userdto.getEmailVerificationStatus());
	         response.setUserEducations(educations);
	         response.setAccountStatus(userdto.getStatus());
	         response.setEmail(userdto.getEmail());
	         response.setUnreadNotifications(notServ.unReadNotificationCount(userdto.getUserId(), "no"));
	         response.setPhone(userdto.getPhone());
	         response.setResponseMsg("latest user fetched succssfull");
	         response.setRole(roledto.getName());
	         response.setStatus("success");
	        
	         response.setUserId(userId);
	         response.setUsername(userdto.getName());
	         response.setUserProfile(userProfiledto);
	         response.setLogId(logId);
	         response.setLastLogin(LocalDateTime.now());
	         
	         System.out.println(response.getUnreadNotifications());
	         return ResponseEntity.ok(response);
			  
		  }
		
			return ResponseEntity.ok(Map.of(
					 "status","unsuccessfull",
					 "responseMsg","failed to fatch user record"
					)) ;  
	 }
	 
	 @GetMapping("/admin-dashboard-statistics")
	 public ResponseEntity<?> getDashboardStatistics() {
		 Map<String, Long> statistics = Map.of(
			        "totalUsers", adminServ.totalUsersCount(),
			        "loggedInUsers", adminServ.currentLoggedInUser(),
			        "activeUsers", adminServ.UserCountByStatus("ACTIVE"),
			        "inActiveUsers", adminServ.UserCountByStatus("INACTIVE"),
			        "blockedUsers", adminServ.UserCountByStatus("BLOCKED"),
			        "deletedUsers", adminServ.UserCountByStatus("DELETED")
			    );

		 return  ResponseEntity.ok(statistics);

	 }
}
	  

