package com.isrdc.rests;


import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.isrdc.dtos.AI_InsightsDto;
import com.isrdc.dtos.AdminLoginResponseDto;
import com.isrdc.dtos.LoginHistoryDto;
import com.isrdc.dtos.LoginResponseDto;
import com.isrdc.dtos.NotificationDto;
import com.isrdc.dtos.OldPasswordDto;
import com.isrdc.dtos.ResetPasswordDto;
import com.isrdc.dtos.RoleDto;
import com.isrdc.dtos.UserDto;
import com.isrdc.dtos.UserEducationdto;
import com.isrdc.dtos.UserProfileDto;
import com.isrdc.exceptions.SignupFailedException;
import com.isrdc.jwts.JwtService;
import com.isrdc.services.NotificationService;
import com.isrdc.services.OTPService;
import com.isrdc.services.RoleService;
import com.isrdc.services.UserEducationService;
import com.isrdc.services.UserProfileService;
import com.isrdc.services.UserService;
import com.isrdc.services.AIInsightsService;
import com.isrdc.services.ActivityService;
import com.isrdc.services.AdminService;
import com.isrdc.services.AuthService;
import com.isrdc.services.ContactService;
import com.isrdc.services.LoginAttemptsService;
import com.isrdc.services.LoginHistoryService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class AuthRestController {
	@Autowired
	private ActivityService actServ;
	@Autowired
	private OTPService otpserv;
	@Autowired
	private AuthService authServ;
	@Autowired
	private UserService userServ;
	@Autowired
	private RoleService roleServ;
	@Autowired
	private LoginAttemptsService attemptServ;
	@Autowired
	private UserProfileService profileServ;
	@Autowired
	private NotificationService notificationServ;
	@Autowired
	private PasswordEncoder passenc;
	@Autowired
	private AuthenticationManager authmanager;
	@Autowired
	private JwtService jwtServ;
	@Autowired 
	private LoginHistoryService logServ;
	@Autowired
	private UserEducationService eduServ;
	@Autowired
	private AIInsightsService aiServ;
	@Autowired
	private AdminService adminServ;
	@Autowired
	private ContactService conServ;
  @PostMapping("/signup")
  public ResponseEntity<?> signUp( @Valid @RequestBody UserDto user,BindingResult res) {
	  if(res.hasErrors()) {
		  throw new SignupFailedException(" Signup Failed Please Try Again");
	  }
	user.setPassword( passenc.encode(user.getPassword()));
	authServ.signup(user);
	UserDto userdto=userServ.findUser(user.getEmail());
	notificationServ.createNotification(userdto.getUserId(), "Verify Your Email Address", "Welcome! A verification email has been sent to your registered email address. Please check your inbox and verify your email to activate your account.");
	notificationServ.createAdminNotification(
		    "New User Registered",
		    user.getName() + " has successfully completed the signup process on CareerPilot AI. A verification email has been sent to their registered email address."
		);
	actServ.createActivity(userdto.getUserId(), "A verification email was successfully sent to your registered email address. Please verify your email to activate your account..", "Account Verification Email Sent");
	 return ResponseEntity.ok(Map.of(
			 "Status","success",
			 "Message","Congratualations Your is account created you are signup successfully"
			 ));
  }
  

	
  @PostMapping("/verify-old-password")
  public ResponseEntity<?> verifyOldPassword(  @RequestBody OldPasswordDto passworddto) {
	  System.out.println("client password  ="+passworddto.getOldPassword()+"  userId = "+passworddto.getUserId());
	  UserDto user = userServ.findUserById(passworddto.getUserId());
	           
if(user != null) {
	 boolean isVerified= passenc.matches( passworddto.getOldPassword(),user.getPassword());
	 System.out.println(" isVerifies  = "+isVerified);
	           if(isVerified == true) {
	 return ResponseEntity.ok(Map.of(
			 "Status","success",
			 "Message","Congratualations Your old password are verified successfully"
			 ));
	 }
}     
	           return ResponseEntity.ok(Map.of(
	      			 "Status","unsuccess",
	      			 "Message","oops sorry old password are not verified successfully"));
  }
  
  
  @PostMapping("/signin")
  public ResponseEntity<?> signIn(@Valid @RequestBody UserDto dto,HttpServletRequest req) {
      System.out.println("========== SIGNIN API CALLED ==========");
      String email=dto.getEmail();
      String ipAddress = req.getRemoteAddr();
      String userAgent = req.getHeader("User-Agent");
     
      if (attemptServ.isRateLimited(email, ipAddress)) {
    	  notificationServ.createAdminNotification(
    		        "Too Many Login Attempts",
    		        "Multiple unsuccessful login attempts have been detected for the account associated with "
    		        + email + ". Login has been temporarily restricted for security reasons."
    		    );
          attemptServ.saveAttempt(
                  email,
                  ipAddress,
                  null,
                  "RATE_LIMITED",
                  "TOO_MANY_ATTEMPTS",
                  userAgent
          );

          return ResponseEntity.status(429).body(Map.of(
                  "status", "unsuccessful",
                  "responseMsg", "Too many failed login attempts. Please try again after 15 minutes."
          ));
      }

      // STEP 2: Find user
      UserDto userdto = userServ.findUser(dto.getEmail());

      if (userdto == null) {

          attemptServ.saveAttempt(
                  email,
                  ipAddress,
                  null,
                  "FAILED",
                  "USER_NOT_FOUND",
                  userAgent
          );
            // Check whether this was the 5th failed attempt
          if (attemptServ.isRateLimited(email, ipAddress)) {
              return ResponseEntity.status(429).body(Map.of(
                      "status", "unsuccessful",
                      "responseMsg", "Too many failed login attempts. Please try again after 15 minutes."
              ));
          }

          return ResponseEntity.ok(Map.of(
                  "status", "unsuccessful",
                  "responseMsg", "Invalid email or password"
          ));
      }   
      
      LocalDateTime previousLogin = userdto.getLastloginAt();
      
      String accountStatus = userdto.getStatus();

      if (accountStatus == null) {
          return ResponseEntity.ok(Map.of(
              "status", "unsuccessful",
              "responseMsg", "Invalid email or password"
          ));
      }
System.out.println("DATABASE STATUS: [" + userdto.getStatus() + "]");
//deleted CHECK
if ("DELETED".equalsIgnoreCase(userdto.getStatus().trim())) {
System.out.println("========== DELETED USER - LOGIN BLOCKED ==========");
notificationServ.createAdminNotification(
        "Blocked User Login Attempt",
        userdto.getName() + " attempted to log in to CareerPilot AI, but their account is blocked."
    );
attemptServ.saveAttempt(
	    email,
	    ipAddress,
	    userdto.getUserId(),
	    "FAILED",
	    "ACCOUNT_DELETED",
	    userAgent
	);
return ResponseEntity.ok(Map.of(
            "status", "unsuccessful",
            "responseMsg", "This account has been deleted and is no longer active. Please contact support if you believe this is a mistake.",
            "accountStatus", "Deleted"
    ));
}
// INACTIVE CHECK
      if ("InACTIVE".equalsIgnoreCase(userdto.getStatus().trim())) {
System.out.println("========== INACTIVE USER - LOGIN BLOCKED ==========");
notificationServ.createAdminNotification(
        "Inactive User Login Attempt",
        userdto.getName() + " attempted to log in to CareerPilot AI, but their account is currently inactive."
    );
attemptServ.saveAttempt(
	    email,
	    ipAddress,
	    userdto.getUserId(),
	    "FAILED",
	    "ACCOUNT_INACTIVE",
	    userAgent
	);
return ResponseEntity.ok(Map.of(
                  "status", "unsuccessful",
                  "responseMsg", "Please verify your email before logging in.",
                  "accountStatus", "InActive"
          ));
      }

      // BLOCKED CHECK
      if ("BLOCKED".equalsIgnoreCase(userdto.getStatus().trim())) {
System.out.println("========== BLOCKED USER - LOGIN BLOCKED ==========");
notificationServ.createAdminNotification(
        "Blocked User Login Attempt",
        userdto.getName() + " attempted to log in to CareerPilot AI, but their account is blocked."
    );
attemptServ.saveAttempt(
	    email,
	    ipAddress,
	    userdto.getUserId(),
	    "FAILED",
	    "ACCOUNT_BLOCKED",
	    userAgent
	);
return ResponseEntity.ok(Map.of(
                  "status", "unsuccessful",
                  "responseMsg", "Your account has been blocked. Please contact administrator.",
                  "accountStatus", "Blocked"
          ));
      }
      
      

      // ONLY ACTIVE USER WILL REACH HERE
      System.out.println("========== STATUS OK - AUTHENTICATING ==========");
      UsernamePasswordAuthenticationToken token =
              new UsernamePasswordAuthenticationToken(email, dto.getPassword());

      Authentication auth;

      try {
          auth = authmanager.authenticate(token);

      } catch (AuthenticationException e) {

          attemptServ.saveAttempt(
                  email,
                  ipAddress,
                  userdto.getUserId(),
                  "FAILED",
                  "INVALID_PASSWORD",
                  userAgent
          );
          return ResponseEntity.ok(Map.of(
                  "status", "unsuccessful",
                  "responseMsg", "Invalid email or password"
          ));
      } 
if (auth.isAuthenticated()) {
	
 String jwtToken = jwtServ.generateToken(dto.getEmail());
userServ.updateLastloginUser(dto.getEmail());
      LoginHistoryDto logindto=    authServ.createLoginHistoryAndActivityLogs(dto.getEmail(),req);
       RoleDto roledto = roleServ.getRoleByUserId(userdto.getUserId());
          String roleName=roledto.getName();
          UserProfileDto userProfiledto=profileServ.findUserProfile(userdto.getUserId());
          List<UserEducationdto>educations=eduServ.fetchAllEducation(userProfiledto.getProfileId());
          attemptServ.saveAttempt(
                  email,
                  ipAddress,
                  userdto.getUserId(),
                  "SUCCESS",
                  null,
                  userAgent
          );
          
 if(roleName.equals("ADMIN") ) {
	   System.out.println("roleName :  "+roleName);
	   long totalUser=adminServ.totalUsersCount();
	   long loggedInUsers=adminServ.currentLoggedInUser();
	   long activeUsers=adminServ.UserCountByStatus("ACTIVE");
	   long blockedUsers=adminServ.UserCountByStatus("BLOCKED");
	   long deletedUsers=adminServ.UserCountByStatus("DELETED");
	   long inactiveUsers=adminServ.UserCountByStatus("INACTIVE");
	   System.out.println("cueent loggedin user :  "+loggedInUsers);
	   
	   AdminLoginResponseDto adminResp = new AdminLoginResponseDto();
          adminResp.setUnReadContactMessageCount(conServ.getUnreadContactMessageCount());
	     adminResp.setActiveUsers(activeUsers);
	     adminResp.setBlockedUsers(blockedUsers);
	     adminResp.setDeletedUsers(deletedUsers);
	     adminResp.setInActiveUsers(inactiveUsers);
	     adminResp.setLoggedInUsers(loggedInUsers);
	     adminResp.setTotalUsers(totalUser);
	    // Admin basic information
	    adminResp.setAdminId(userdto.getUserId());
	    adminResp.setUsername(userdto.getName());
	    adminResp.setEmail(userdto.getEmail());
	    adminResp.setPhone(userdto.getPhone());

	    // Authentication
	    adminResp.setToken(jwtToken);
	    adminResp.setRole(roleName);
	    adminResp.setAccountStatus(accountStatus);

	    // Verification status
	    adminResp.setEmailVerificationStatus(
	        userdto.getEmailVerificationStatus()
	    );

	    adminResp.setPhoneVerificationStatus(
	        userdto.getPhoneVerificationStatus()
	    );


	    // Education information
	    adminResp.setUserEducations(
	        educations != null ? educations : List.of()
	    );

	    // Notification count
	    adminResp.setUnreadNotifications(
	        notificationServ.unReadAdminNotificationCount(
	            userdto.getUserId(), "no"
	        )
	    );
	    
	    if (userProfiledto != null) {
	        adminResp.setUserProfile(userProfiledto);
	        adminResp.setProfilePercentage(
	            profileServ.calculateProfilePercentage(userProfiledto.getProfileId())
	        );
	    } else {
	        adminResp.setProfilePercentage(0.0);
	    }
	    
	    // Login history
	    adminResp.setLogId(logindto.getLoginId());
       adminResp.setPasswordChangeRequired(userdto.getPasswordChangeRequired());
	    // Current login time
	    adminResp.setLastLogin(previousLogin);
	    adminResp.setLoginTime(LocalDateTime.now());
	    // Response
	    adminResp.setResponseMsg("Admin login successful");
	    adminResp.setStatus("success");

	    return ResponseEntity.ok(adminResp);
	    
	    }
 
 if(roleName.equals("USER") ) {
	  System.out.println("roleName :  "+roleName);
	   //      response preparing

AI_InsightsDto aiResp=null;


try {
    aiResp = aiServ.fetchAIInsights(userProfiledto.getProfileId());

} catch (Exception e) {
    System.err.println(
        "AI Insights not available for profile: "
        + userProfiledto.getProfileId()
    );

    System.err.println("Reason: " + e.getMessage());
}
	   LoginResponseDto response=new LoginResponseDto();
       response.setPhoneVerificationStatus(userdto.getPhoneVerificationStatus());
       response.setEmailVerificationStatus(userdto.getEmailVerificationStatus());
       response.setUserEducations(educations);
       response.setAccountStatus(accountStatus);
       response.setEmail(userdto.getEmail());
       response.setPasswordChangeRequired(userdto.getPasswordChangeRequired());
       response.setUnreadNotifications(notificationServ.unReadNotificationCount(userdto.getUserId(), "no"));
       response.setPhone(userdto.getPhone());
       response.setResponseMsg("login successfull");
       response.setRole(roledto.getName());
       response.setStatus("success");
       response.setToken(jwtToken);
       response.setAiResp(aiResp);
       response.setUserId(userdto.getUserId());
       response.setUsername(userdto.getName());
       response.setUserProfile(userProfiledto);
       response.setLoginTime(LocalDateTime.now());
       response.setLogId(logindto.getLoginId());
       response.setLastLogin(previousLogin);
       notificationServ.createAdminNotification(
    		    "User Login Successful",
    		    userdto.getName() + " has successfully logged in to CareerPilot AI."
    		);
       return ResponseEntity.ok(response);
 }
 
  
      }
return ResponseEntity.ok(Map.of(
              "status", "unsuccessful",
              "responseMsg", "Invalid email or password"
      ));
  }
  
  
  @GetMapping("/send-otp")
	public String sendOTP(@RequestParam("phone")String phone) {
		otpserv.sendOTP(phone);
		 return "OTP sent Successfully.........";
	}
  
  @GetMapping("/session-expired/{logId}")
	public ResponseEntity<?> sessionExpiredLogout(@PathVariable("logId")Integer logId) {
		System.out.println("session-expired entering...."+logId);
		logServ.setLogoutTime(logId);
		 return ResponseEntity.ok(Map.of(
                 "status", "successfull",
                 "responseMsg", "Your logout history saved..."
                 
         ));
	}
  
  @PostMapping("/heartbeat/{logId}")
	public ResponseEntity<?> hearBeat(@PathVariable Integer logId) {
	  System.out.println("logout ...."+logId);
	  boolean updated = logServ.updateLastActivity(logId);

	    if (!updated) {
	        return ResponseEntity.badRequest().body(Map.of(
	            "status", "failed",
	            "responseMsg", "Invalid or expired login session"
	        ));
	    }
		 return ResponseEntity.ok(Map.of(
             "status", "successfull",
             "responseMsg", "Your logout history saved..."
             
     ));
	}
	
  @GetMapping("/logout/{logId}")
	public ResponseEntity<?> Logout(@PathVariable Integer logId) {
	  System.out.println("logout ...."+logId);
		logServ.setLogoutTime(logId);
		 return ResponseEntity.ok(Map.of(
               "status", "successfull",
               "responseMsg", "Your logout history saved..."
               
       ));
	}
	
	@GetMapping("/verify-otp")
	public ResponseEntity<?> verifyOTP(@RequestParam String phone, @RequestParam String otp) {
	boolean isVerifiedOTP=	otpserv.verify(phone,otp);
	System.out.println(isVerifiedOTP);
	return  ResponseEntity.ok(
				((Map.of(
						 "status","success","msg","OTP verified Successfully"))
				)	);}
	
  @GetMapping("/verify-email")
  public void verifyToken(@RequestParam String token,HttpServletResponse res)throws IOException {
	String isEmail= authServ.verifyEmail(token);
	String location="http://localhost:5173/"+isEmail;
  res.sendRedirect(location);
  }
  
  @GetMapping("/verify-passwordtoken")
  public void verifyPasswordToken(@RequestParam String token,HttpServletResponse res)throws IOException {
	  String status = authServ.verifyToken(token);
System.out.println(status);
	    if ("verified-token".equals(status)) {
	        res.sendRedirect("http://localhost:5173/reset-password?token=" + token);
	    } else if ("expired-token".equals(status)) {
	        res.sendRedirect("http://localhost:5173/expired-token");
	    } else {
	        res.sendRedirect("http://localhost:5173/invalid-token");
	    }
  }
	
  @PostMapping("/resend-verificationmail")
  public ResponseEntity<?> resendVerificationMail(@RequestBody UserDto dto) {
	String email=dto.getEmail();
	System.out.println(email);
	UserDto userdto=userServ.findUser(email);
	authServ.reSendVerificationMail(email);
	notificationServ.createNotification(userdto.getUserId(), "Verification Email Sent", "A new verification email has been sent to your registered email address. Please check your inbox.");
	notificationServ.createAdminNotification(
		    "Verification Email Resent",
		    userdto.getName() + " has requested a new email verification link. A verification email has been sent to their registered email address."
		);
	actServ.createActivity(userdto.getUserId(), "A new account verification email was sent to your registered email address.", "Verification Email Resent");
	return ResponseEntity.ok(Map.of(
			 "Status","success",
			 "Message","Email sent successfully"
			 ));
  }
  
  
  
  
  @PostMapping("/reset-password")
  public ResponseEntity<?> resetPassword(@RequestBody UserDto dto) {
	String email=dto.getEmail();
	System.out.println(email);
	authServ.SendPasswordResetMail(email);
	
	UserDto userdto=userServ.findUser(email);
	notificationServ.createNotification(userdto.getUserId(), "password changed", "Your password has been successfully changed. A confirmation email has also been sent to your registered email address now remember next time");
	notificationServ.createAdminNotification(
		    "Password Reset Email Sent",
		    userdto.getName() + " has requested a password reset. A password reset email has been successfully sent to their registered email address."
		);
	actServ.createActivity(userdto.getUserId(), "Your password has been successfully changed. A confirmation email has also been sent to your registered email address.", "Password Changed");
	return ResponseEntity.ok(Map.of(
			 "Status","success",
			 "Message","password resetmail sent successfully"
			 ));
  }
  
  @PostMapping("/change-password")
  public ResponseEntity<?> UpdatePassword(@RequestBody ResetPasswordDto userdto) throws IOException {
	String querypassword= userdto.getPassword();
	UserDto dto=userServ.findUserById(userdto.getUserId());
	System.out.println(querypassword);
	userServ.updatePassword(passenc.encode(querypassword),userdto.getUserId());
	notificationServ.createNotification(userdto.getUserId(), "password changed", "Your password is updated now remember next time");
	notificationServ.createAdminNotification(
		    "Password Updated",
		    dto.getName() + " has successfully updated their account password on CareerPilot AI."
		);
	actServ.createActivity(userdto.getUserId(), "Your account password was successfully changed.", "Password Updated");
	  long count=  notificationServ.unReadNotificationCount(userdto.getUserId(), "no");
		return ResponseEntity.ok(Map.of(
				 "Status","success",
				 "Message","password updated successfully",
				 "unReadNotifications",count
				 ));
	}
    
  @PostMapping("/update-password")
  public ResponseEntity<?> UpdatePassword(@RequestBody ResetPasswordDto dto,HttpServletResponse res) throws IOException {
	String token=dto.getToken();
	String querypassword= dto.getPassword();
	System.out.println(querypassword);
	System.out.println(token);
	String status=authServ.verifyToken(token);
	if ("verified-token".equals(status)) {
		UserDto userdto=userServ.findUserByToken(token);
		System.out.println(userdto);
		userServ.updatePassword(passenc.encode(querypassword),userdto.getUserId());
	notificationServ.createNotification(userdto.getUserId(), "password changed", "Your password is updated now remember next time");
	notificationServ.createAdminNotification(
		    "Password Updated",
		    userdto.getName() + " has successfully updated their account password on CareerPilot AI."
		);
	actServ.createActivity(userdto.getUserId(), "Your account password was successfully changed.", "Password Updated");
		 long count=  notificationServ.unReadNotificationCount(userdto.getUserId(), "no");
		return ResponseEntity.ok(Map.of(
				 "Status","success",
				 "Message","password updated successfully",
				 "unReadNotifications",count
				 ));}
    else if ("expired-token".equals(status)) {
    	return ResponseEntity.ok(Map.of(
   			 "Status","expired",
   			 "Message","password expired "
   			 ));
    } else {
    	return ResponseEntity.ok(Map.of(
   			 "Status","invalid",
   			 "Message","password is invalid"
   			 ));
    }
	}
  }
	
  
