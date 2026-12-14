package com.isrdc.rests;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import org.springframework.web.bind.annotation.RestController;

import com.isrdc.dtos.UserEducationdto;
import com.isrdc.services.ActivityService;
import com.isrdc.services.NotificationService;
import com.isrdc.services.UserEducationService;
import com.isrdc.services.UserService;

import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class UserEducationRestController {
@Autowired
private UserEducationService eduServ;
@Autowired 
private ActivityService actServ;
@Autowired
private NotificationService notServ;
@Autowired
private UserService userServ;
@GetMapping("/fetch-educations/{profileId}")
public ResponseEntity<?>fetchAllEducations(@PathVariable("profileId") Integer profileId){
	 long count=  notServ.unReadNotificationCount(profileId, "no");
	List<UserEducationdto>educations= eduServ.fetchAllEducation(profileId);
	return ResponseEntity.ok(Map.of(
			"status","success",
			"message","education fetched successfully",
			"educations",educations,
			"unReadNotifications",count
			));
}


	@PostMapping("/save-education/{profileId}")
	public ResponseEntity<?>saveEducation(@PathVariable("profileId") Integer profileId,
		@Valid	@RequestBody  UserEducationdto education
			){
		eduServ.saveEducation(education, profileId);
	
		actServ.createActivity(
			    profileId,
			    "New education details have been added to your profile.",
			    "Education Added"
			);
		return ResponseEntity.ok(Map.of(
				"status","success",
				"message","education saved successfully"
				
				));
	}
	
	
	@PostMapping("/edit-education/{educationId}")
	public ResponseEntity<?>editEducation(@PathVariable("educationId") Integer educationId,
		@Valid	@RequestBody  UserEducationdto education){
		eduServ.updateEducation(education, educationId);
		  Integer profileId=eduServ.findUserProfileIdByEducationId(educationId);
		  
		  long count=notServ.unReadNotificationCount(profileId, "no");
		notServ.createNotification(
			    profileId,
			    "Education Updated",
			    "Education details have been updated in your profile."
			  
			);
		notServ.createAdminNotification(
			    "Education Details Updated",
			    userServ.findUserById(profileId).getName() + " has successfully updated their education details on CareerPilot AI."
			);
		actServ.createActivity(
			    profileId,
			    "Education details have been updated in your profile.",
			    "Education Updated"
			);
		
		return ResponseEntity.ok(Map.of(
				"status","success",
				"message","education saved successfully",
				"unReadNotifications" ,count
				));
	}
	
	
	@DeleteMapping("/delete-education/{educationId}")
	public ResponseEntity<?>deleteEducation(@PathVariable("educationId") Integer educationId){
		   Integer profileId=eduServ.findUserProfileIdByEducationId(educationId);
		eduServ.deleteEducation(educationId);
		actServ.createActivity(
			    profileId,
			    "Education Deleted",
			    "Education details have been deleted from your profile."
			);
		
		return ResponseEntity.ok(Map.of(
				"status","success",
				"message","education deleted successfully"
				
				));
	}

}
