package com.isrdc.rests;

import java.io.IOException;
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

import com.isrdc.dtos.UserDto;
import com.isrdc.services.ActivityService;
import com.isrdc.services.AuthService;
import com.isrdc.services.NotificationService;
import com.isrdc.services.OTPService;
import com.isrdc.services.UserService;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class UserRestController {
	
   @Autowired 
   private UserService userServ;
   @Autowired
   private NotificationService notServ;
   @Autowired
   private ActivityService actServ;
   @Autowired
	private OTPService otpserv;
   @Autowired
	private AuthService authServ;
   
   
	@DeleteMapping("/delete-account/{userId}")
	public ResponseEntity<?>deleteUser( @PathVariable("userId") Integer userId){
		System.out.println("delete-account api called");
		userServ.deleteUser(userId);
		notServ.createNotification(userId, "Account Deleted Successfully","Your account has been successfully deleted. Thank you for being a part of our platform. We're sorry to see you go!");
		actServ.createActivity(userId, "Your account deletion request was successfully processed. Your account has been deactivated and access to your account is no longer available", "Account Deletion");
		System.out.println("delete-account api ended");
		return ResponseEntity.ok(Map.of(
	    		
				 "Message","oops sorry old password are not verified successfully",
	    		"Status","success"
	    		));
	             
	}
	
	
	 @GetMapping("/send-otp-updatephone")
		public String sendPhoneOTP(@RequestParam("phone")String phone) {
			otpserv.sendOTP(phone);
			 return "OTP sent Successfully.........";
		}
	 
	 
		@GetMapping("/verify-otp-updatePhone/{id}")
		public ResponseEntity<?> updatePhone(@RequestParam String phone,@PathVariable("id") Integer id, @RequestParam String otp) {
		boolean isVerifiedOTP=	otpserv.verify(phone,otp);
		System.out.println(isVerifiedOTP);
		if(isVerifiedOTP) {
			userServ.updatePhone(id, phone);
		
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
				userServ.updateEmail(userId, email);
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

	 
}
	  

