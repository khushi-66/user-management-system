package com.isrdc.rests;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.isrdc.services.ActivityService;
import com.isrdc.services.NotificationService;
import com.isrdc.services.UserService;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class UserRestController {
   @Autowired 
   private UserService userServ;
   @Autowired
   private NotificationService notServ;
   @Autowired
   private ActivityService actServ;
   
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
	

}
