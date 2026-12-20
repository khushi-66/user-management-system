package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.isrdc.dtos.ContactDto;
import com.isrdc.dtos.ReplyRequestDto;
import com.isrdc.dtos.SortingUserDto;
import com.isrdc.entities.Contact;
import com.isrdc.entities.Notification;
import com.isrdc.entities.User;
import com.isrdc.entities.UserProfile;
import com.isrdc.exceptions.RateLimitException;
import com.isrdc.repos.ActivityLogRepo;
import com.isrdc.repos.ContactRepo;
import com.isrdc.utils.EmailSender;

import jakarta.persistence.EntityNotFoundException;


@Service
public class ContactService {

    private final ActivityLogRepo activityLogRepo;

	@Autowired
	private ContactRepo repo;
	
	@Autowired
	private EmailSender sender;
	@Autowired
	private NotificationService notServ;

    ContactService(ActivityLogRepo activityLogRepo) {
        this.activityLogRepo = activityLogRepo;
    }
	public void handleContact(ContactDto con) {
		
		Contact contact=new Contact();
		BeanUtils.copyProperties(con, contact);
	       contact.setStatus("UNREAD");
		LocalDateTime onehourseago=LocalDateTime.now().minusHours(1);
		int count=repo.countByEmailAndCreateAtAfter(con.getEmail(), onehourseago);
		System.out.println(count);
		if(count>5) {
		throw new RateLimitException("You’ve reached the maximum number of messages allowed for now. Please try again after 1 hours.");
		}
		repo.save(contact);
		sender.sendEmail(contact);
		notServ.createAdminNotification(
			    "New Contact Message",
			    contact.getName() + " sent a message: " + contact.getSubject()
			);
	}

	
	public long getUnreadContactMessageCount() {
	    return repo.countByStatus("UNREAD");
	}
	
	public List<ContactDto>fetchUnReadContactMassage(){
		List<Contact>contacts= repo.findByStatus("UNREAD");
		List<ContactDto>dtos=new ArrayList<>();
		   for(Contact con:contacts) {
			   ContactDto dto=new ContactDto();
			   BeanUtils.copyProperties(con, dto);
			   dtos.add(dto);
		   }
		return dtos;
	}
	
	public Page<ContactDto> fetchContactMessages(
	        int page,
	        String search,
	        String sortBy,
	        String sortDirection,
	        String status) {

	    if (page < 0) {
	        page = 0;
	    }

	    // Allowed sorting fields
	    List<String> allowedFields = List.of(
	        "createAt",
	        "name",
	        "email",
	        "subject"
	    );

	    if (sortBy == null || !allowedFields.contains(sortBy)) {
	        sortBy = "createAt";
	    }

	    Sort.Direction direction =
	        "ASC".equalsIgnoreCase(sortDirection)
	            ? Sort.Direction.ASC
	            : Sort.Direction.DESC;

	    Pageable pageable = PageRequest.of(
	        page,
	        5,
	        Sort.by(direction, sortBy)
	    );

	    // Normalize search
	    search = search == null ? "" : search.trim();

	    // Normalize status
	    if (status == null || status.isBlank()
	            || "ALL".equalsIgnoreCase(status)) {
	        status = null;
	    } else {
	        status = status.toUpperCase();

	        if (!List.of("UNREAD", "READ", "REPLIED").contains(status)) {
	            throw new IllegalArgumentException("Invalid contact message status");
	        }
	    }

	    Page<Contact> contactPage =
	        repo.searchContactMessages(search, status, pageable);
        
        List<ContactDto> contactDtos = new ArrayList<>();
    for(Contact contact:contactPage.getContent()) {
    	   ContactDto dto=new ContactDto();
    	   BeanUtils.copyProperties(contact, dto);
    	      contactDtos.add(dto);
    }
       

        return new PageImpl<>(
                contactDtos,
                pageable,
                contactPage.getTotalElements()
        );
    }
	  
	  
		public void markAllContactMessageAsRead() {

		    List<Contact> contacts =
		        repo.findByStatus( "UNREAD");

		    for (Contact con : contacts) {
		       con.setStatus("READ");
		    }

		    repo.saveAll(contacts);
		}
		
		public boolean markAsRead(Integer contactId) {

			 Optional<Contact> optional =
			            repo.findById(contactId);

			    if (optional.isEmpty()) {
			        return false;
			    }
			    Contact con=optional.get();
	        con.setStatus("READ");
		    repo.save(con);
		    return true;
		}
		
		public boolean deleteContactMessage(Integer contactId) {

		    Optional<Contact> optional =
		            repo.findById(contactId);

		    if (optional.isEmpty()) {
		        return false;
		    }

		    Contact contact = optional.get();

		   
		    repo.delete(contact);

		    return true;
		}
		
		public boolean markAsUnRead(Integer contactId) {

			 Optional<Contact>optional=repo.findById(contactId);
			 if (optional.isEmpty()) {
			        return false;
			    }
			Contact con=optional.get();
	        con.setStatus("UNREAD");
		    repo.save(con);
		    
		 return  true;
		}
		
		
		@Transactional
		public void bulkDeleteContactMessages(List<Integer> contactIds) {

		    Set<Integer> uniqueUserIds = new HashSet<>(contactIds);

		    if (uniqueUserIds.contains(null)) {
		        throw new IllegalArgumentException("User ID cannot be null.");
		    }

		    // Fetch all selected users
		    List<Contact> contacts = repo.findAllById(uniqueUserIds);

		    // Validate whether all users exist
		    if (contacts.size() != uniqueUserIds.size()) {
		        throw new RuntimeException("Some selected contact messages were not found.");
		    }
		   

		    repo.deleteAllInBatch(contacts);
		}
		
		public ContactDto getContactMessageById(Integer contactId) {

		    return repo.findById(contactId)
		        .map(contact -> {
		            ContactDto dto = new ContactDto();
		            BeanUtils.copyProperties(contact, dto);
		            return dto;
		        })
		        .orElse(null);
		}
		
		
		@Transactional
		public ContactDto replyToContactMessage(
		        Integer contactId,
		        ReplyRequestDto request
		) {

		    Contact contact = repo.findByIdForUpdate(contactId)
		        .orElseThrow(() ->
		            new EntityNotFoundException("Contact message not found.")
		        );

		    if ("REPLIED".equalsIgnoreCase(contact.getStatus())) {
		        throw new IllegalStateException(
		            "This contact message has already been replied to."
		        );
		    }

		    // First send email
		    sender.sendReplyEmail(
		        contact,
		        request.getSubject(),
		        request.getReplyMessage()
		    );

		    // Update status only after successful email sending
		    contact.setStatus("REPLIED");

		    Contact savedContact = repo.save(contact);

		    ContactDto dto = new ContactDto();
		    BeanUtils.copyProperties(savedContact, dto);

		    return dto;
		}
	
}
