package com.isrdc.repos;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.isrdc.entities.Notification;
import com.isrdc.entities.User;



public interface NotificationRepo extends JpaRepository<Notification, Integer> {
 public List<Notification> findAllByUserUserId(Integer userid);
  public long countByUser_UserIdAndIsRead(Integer userId, String isRead);
  List<Notification> findByUser_UserIdAndIsRead(
		    Integer userId, String isRead
		);
  Optional<Notification> findByNotificationId(Integer notificationId);
  
  
}
