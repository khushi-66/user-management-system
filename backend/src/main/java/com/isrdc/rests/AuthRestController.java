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
import com.isrdc.services.AuthService;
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
  @PostMapping("/signup")
  public ResponseEntity<?> signUp( @Valid @RequestBody UserDto user,BindingResult res) {
	  if(res.hasErrors()) {
		  throw new SignupFailedException(" Signup Failed Please Try Again");
	  }
	user.setPassword( passenc.encode(user.getPassword()));
	authServ.signupUser(user);
	UserDto userdto=userServ.findUser(user.getEmail());
	notificationServ.createNotification(userdto.getUserId(), "Verify Your Email Address", "Welcome! A verification email has been sent to your registered email address. Please check your inbox and verify your email to activate your account.");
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
      System.out.println("Email: " + dto.getEmail());
      UserDto userdto = userServ.findUser(dto.getEmail());
        if (userdto == null) {
          System.out.println("USER NOT FOUND");
          return ResponseEntity.ok(Map.of(
                  "status", "unsuccessful",
                  "responseMsg", "Invalid email or password"
          ));
      }
System.out.println("DATABASE STATUS: [" + userdto.getStatus() + "]");
//deleted CHECK
if ("Deleted".equalsIgnoreCase(userdto.getStatus().trim())) {
System.out.println("========== DELETED USER - LOGIN BLOCKED ==========");
return ResponseEntity.ok(Map.of(
            "status", "unsuccessful",
            "responseMsg", "This account has been deleted and is no longer active. Please contact support if you believe this is a mistake.",
            "accountStatus", "Deleted"
    ));
}
// INACTIVE CHECK
      if ("InActive".equalsIgnoreCase(userdto.getStatus().trim())) {
System.out.println("========== INACTIVE USER - LOGIN BLOCKED ==========");
return ResponseEntity.ok(Map.of(
                  "status", "unsuccessful",
                  "responseMsg", "Please verify your email before logging in.",
                  "accountStatus", "InActive"
          ));
      }

      // BLOCKED CHECK
      if ("Blocked".equalsIgnoreCase(userdto.getStatus().trim())) {
System.out.println("========== BLOCKED USER - LOGIN BLOCKED ==========");
return ResponseEntity.ok(Map.of(
                  "status", "unsuccessful",
                  "responseMsg", "Your account has been blocked. Please contact administrator.",
                  "accountStatus", "Blocked"
          ));
      }
      
      

      // ONLY ACTIVE USER WILL REACH HERE
      System.out.println("========== STATUS OK - AUTHENTICATING ==========");
UsernamePasswordAuthenticationToken token =
              new UsernamePasswordAuthenticationToken(
                      dto.getEmail(),
                      dto.getPassword()
              );
Authentication auth = authmanager.authenticate(token);
if (auth.isAuthenticated()) {
 String jwtToken = jwtServ.generateToken(dto.getEmail());
userServ.updateLastloginUser(dto.getEmail());
      LoginHistoryDto logindto=    authServ.createLoginHistoryAndActivityLogs(dto.getEmail(),req);
          System.out.println("loginhistory added and activity added");
          RoleDto roledto = roleServ.getRoleByUserId(userdto.getUserId());
          System.out.println("roledto fetching end");
         //      response preparing
        System.out.println("unReadNotifications count "+notificationServ.unReadNotificationCount(userdto.getUserId(), "no"));
          UserProfileDto userProfiledto=profileServ.findUserProfile(userdto.getUserId());
          
 System.out.println("loginHistory :  "+logindto.getBrowserName());
 
 List<UserEducationdto>educations=eduServ.fetchAllEducation(userProfiledto.getProfileId());
 AI_InsightsDto aiResp=aiServ.fetchAIInsights(userProfiledto.getProfileId());

  LoginResponseDto response=new LoginResponseDto();
         response.setPhoneVerificationStatus(userdto.getPhoneVerificationStatus());
         response.setEmailVerificationStatus(userdto.getEmailVerificationStatus());
         response.setUserEducations(educations);
         response.setAccountStatus(userdto.getStatus());
         response.setEmail(userdto.getEmail());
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
         response.setLogId(logindto.getLoginId());
         response.setLastLogin(LocalDateTime.now());
         
         System.out.println(response.getUnreadNotifications());
         return ResponseEntity.ok(response);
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
	UserDto user=userServ.findUserByToken(token);
	
	actServ.createActivity(user.getUserId(), "Your email is verified now u can login in your account", "welcome");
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
	actServ.createActivity(userdto.getUserId(), "Your password has been successfully changed. A confirmation email has also been sent to your registered email address.", "Password Changed");
	return ResponseEntity.ok(Map.of(
			 "Status","success",
			 "Message","password resetmail sent successfully"
			 ));
  }
  
  @PostMapping("/change-password")
  public ResponseEntity<?> UpdatePassword(@RequestBody ResetPasswordDto userdto) throws IOException {
	String querypassword= userdto.getPassword();
	System.out.println(querypassword);
	userServ.updatePassword(passenc.encode(querypassword),userdto.getUserId());
	notificationServ.createNotification(userdto.getUserId(), "password changed", "Your password is updated now remember next time");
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
	
  
