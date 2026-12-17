package com.isrdc.repos;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.isrdc.entities.LoginHistory;



public interface LoginHistoryRepo extends JpaRepository<LoginHistory, Integer>{
	
	boolean existsByUser_UserIdAndLogoutTimeIsNullAndLastActivityTimeAfter(
		    Integer userId,
		    LocalDateTime time
		);
	
public Optional<LoginHistory> findById(Integer id);

@Query("""
	    SELECT COUNT(DISTINCT l.user.userId)
	    FROM LoginHistory l
	    WHERE l.logoutTime IS NULL
	    AND l.lastActivityTime >= :threshold
	    AND l.user.role.name = 'USER'
	""")
	long countCurrentlyLoggedInUsers(
	    @Param("threshold") LocalDateTime threshold
	);
}
