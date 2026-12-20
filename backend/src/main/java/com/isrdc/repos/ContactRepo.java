package com.isrdc.repos;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.isrdc.entities.Contact;

import jakarta.persistence.LockModeType;

public interface ContactRepo extends JpaRepository<Contact, Integer> {

	public int countByEmailAndCreateAtAfter(String email,LocalDateTime onehourseago);

	public boolean existsByEmail(String email);
	long countByStatus(String status);
	 @Query("""
		        SELECT c FROM Contact c
		        WHERE (
		            :search IS NULL OR :search = ''
		            OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%'))
		            OR LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%'))
		            OR LOWER(c.subject) LIKE LOWER(CONCAT('%', :search, '%'))
		            OR LOWER(c.message) LIKE LOWER(CONCAT('%', :search, '%'))
		        )
		        AND (
		            :status IS NULL OR c.status = :status
		        )
		        """)
		    Page<Contact> searchContactMessages(
		        @Param("search") String search,
		        @Param("status") String status,
		        Pageable pageable
		    );

	  public List<Contact> findByStatus(String string);
	  
	  @Lock(LockModeType.PESSIMISTIC_WRITE)
	  @Query("SELECT c FROM Contact c WHERE c.contactId = :contactId")
	  Optional<Contact> findByIdForUpdate(
	      @Param("contactId") Integer contactId
	  );
}
