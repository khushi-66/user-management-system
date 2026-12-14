package com.isrdc.rests;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RestController;

import com.isrdc.dtos.NotificationDto;

import com.isrdc.services.NotificationService;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationRestController {

	@Autowired
	private NotificationService notServ;
	
	@GetMapping("/get-all-notifications/{userId}")
	public ResponseEntity<?>getAllNotifications(@PathVariable("userId") Integer userId){
		List<NotificationDto>notifications= notServ.fetchAllNotifications(userId);
		long unReadNotificationCount=notServ.unReadNotificationCount(userId, "no");
		return ResponseEntity.ok(Map.of(
                "status", "successfull",
                "responseMsg", "Your logout history saved...",
                "notifications",notifications,
                "unReadNotifications",unReadNotificationCount
        ));
	}
	
	@PutMapping("/mark-all-read/{userId}")
	public ResponseEntity<?>markAllNotificationsRead(@PathVariable("userId") Integer userId){
		System.out.println("mark-all-read api called .....");
		notServ.markAllNotificationsAsRead(userId);
		long unReadNotificationCount=notServ.unReadNotificationCount(userId, "no");
		System.out.println("unread notification count = "+unReadNotificationCount);
		
		return ResponseEntity.ok(Map.of(
                "status", "successfull",
                "responseMsg", "Your all notification marked as read...",
                "unReadNotifications",unReadNotificationCount
        ));
	}
	
	@PutMapping("/mark-read/{notificationId}/{userId}")
	public ResponseEntity<?>markAsRead( @PathVariable("userId") Integer userId ,@PathVariable("notificationId") Integer notificationId){
		
		notServ.markAsRead(notificationId);
		long unReadNotificationCount=notServ.unReadNotificationCount(userId, "no");
	
		return ResponseEntity.ok(Map.of(
                "status", "successfull",
                "responseMsg", "Your  notification marked as read...",
                "unReadNotifications",unReadNotificationCount
        ));
	}
	
	@PutMapping("/mark-unread/{notificationId}/{userId}")
	public ResponseEntity<?>markAsUnRead(@PathVariable("userId") Integer userId,@PathVariable("notificationId") Integer notificationId){
		
		notServ.markAsUnRead(notificationId);
		long unReadNotificationCount=notServ.unReadNotificationCount(userId, "no");
	
		return ResponseEntity.ok(Map.of(
                "status", "successfull",
                "responseMsg", "Your  notification marked as unread...",
                "unReadNotifications",unReadNotificationCount
        ));
	}
	
	@DeleteMapping("/delete-notification/{notificationId}/{userId}")
	public ResponseEntity<?> deleteNotification(
	        @PathVariable("userId") Integer userId,
	        @PathVariable("notificationId") Integer notificationId) {

	    boolean deleted = notServ.deleteNotification(notificationId, userId);

	    if (!deleted) {
	        return ResponseEntity.status(404).body(Map.of(
	                "status", "failed",
	                "responseMsg", "Notification not found or unauthorized access."
	        ));
	    }

	    long unReadNotificationCount =
	            notServ.unReadNotificationCount(userId, "no");

	    return ResponseEntity.ok(Map.of(
	            "status", "successfull",
	            "responseMsg", "Notification deleted successfully.",
	            "unReadNotifications", unReadNotificationCount
	    ));
	}
	

}
