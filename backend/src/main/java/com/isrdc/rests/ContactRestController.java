package com.isrdc.rests;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.isrdc.dtos.ContactDto;
import com.isrdc.dtos.ReplyRequestDto;
import com.isrdc.dtos.RoleDto;
import com.isrdc.dtos.SortingUserDto;
import com.isrdc.dtos.UserDto;
import com.isrdc.exceptions.FormValidationFailedException;
import com.isrdc.services.ContactService;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;

@RestController
public class ContactRestController {
	
    @Autowired
	private ContactService serv;
	
	@PostMapping("/contact")
	public ResponseEntity<?> saveContact(@Valid @RequestBody  ContactDto dto,BindingResult res) {
		
		if(res.hasErrors()) {
			throw new FormValidationFailedException("Contact  Details is not valid Please Enter Valid Data ");
		}
		serv.handleContact(dto);
		return ResponseEntity.ok(Map.of(
			    "status", "success",
			    "message", "Message sent successfully"
			));
		
	}
	
	
	@GetMapping("/contact-messages")
public ResponseEntity<?> fetchContactMessages(

        @RequestParam(defaultValue = "0") int page,

        @RequestParam(required = false) String search,

        @RequestParam(required = false) String sortBy,

        @RequestParam(required = false) String sortDirection,

        @RequestParam(required = false) String status

) {

    Page<ContactDto> contacts =
        serv.fetchContactMessages(
            page,
            search,
            sortBy,
            sortDirection,
            status
        );

    return ResponseEntity.ok(Map.of(
        "status", "success",
        "messages", contacts.getContent(),
        "currentPage", contacts.getNumber(),
        "totalPages", contacts.getTotalPages(),
        "totalElements", contacts.getTotalElements(),
        "hasNext", contacts.hasNext(),
        "hasPrevious", contacts.hasPrevious(),
        "message", "Contact messages fetched successfully"
    ));
}
	
	
	@GetMapping("/fetch-unread-contact-messages")
	public ResponseEntity<?> fetchContactMessages(

      
	        

	) {

	 

	    return ResponseEntity.ok(Map.of(
	        "status", "success",
	       
	        "message", "Contact messages fetched successfully",
	        "unReadMessages", serv.fetchUnReadContactMassage()
	    ));
	}
	
	
	@PutMapping("/mark-allmessages-read")
	public ResponseEntity<?>markAllContactMessagesRead(){
		System.out.println("mark-all-read api called .....");
		serv.markAllContactMessageAsRead();
		long unReadContactMessageCount=serv.getUnreadContactMessageCount();
		System.out.println("unread message count = "+unReadContactMessageCount);
		
		return ResponseEntity.ok(Map.of(
                "status", "successfull",
                "responseMsg", "Your all messages marked as read...",
                "unReadMessage",unReadContactMessageCount
        ));
	}
	
	@PutMapping("/mark-msg-read/{msgId}")
	public ResponseEntity<?>markAsRead( @PathVariable("msgId") Integer msgId){
		
		boolean marked=serv.markAsRead(msgId);
		 if (!marked) {
		        return ResponseEntity.status(404).body(Map.of(
		                "status", "failed",
		                "responseMsg", "message not found or unauthorized access."
		        ));
		        }
		long unReadMsgCount=serv.getUnreadContactMessageCount();
	
		return ResponseEntity.ok(Map.of(
                "status", "successfull",
                "responseMsg", "Your  message marked as read...",
                "unReadMsgCount",unReadMsgCount
        ));
	}
	
	@PutMapping("/mark-msg-unread/{msgId}")
	public ResponseEntity<?>markAsUnRead(@PathVariable("msgId") Integer msgId){
		
		boolean marked=serv.markAsUnRead(msgId);
		
		 if (!marked) {
		        return ResponseEntity.status(404).body(Map.of(
		                "status", "failed",
		                "responseMsg", "message not found or unauthorized access."
		        ));
		        }
		long unReadMsgCount=serv.getUnreadContactMessageCount();
		
	
		  return ResponseEntity.ok(Map.of(
		            "status", "successfull",
		            "responseMsg", "message marked unread successfully.",
		            "unReadMsgCount", unReadMsgCount
		    ));
	}
	
	@DeleteMapping("/delete-msg/{msgId}")
	public ResponseEntity<?> deleteNotification(
	       
	        @PathVariable("msgId") Integer msgId) {

	    boolean deleted =serv.deleteContactMessage(msgId);

	    if (!deleted) {
	        return ResponseEntity.status(404).body(Map.of(
	                "status", "failed",
	                "responseMsg", "message not found or unauthorized access."
	        ));
	    }

	    long unReadMsgCount=serv.getUnreadContactMessageCount();
		

	    return ResponseEntity.ok(Map.of(
	            "status", "successfull",
	            "responseMsg", "message deleted successfully.",
	            "unReadMsgCount", unReadMsgCount
	    ));
	}
	
	
	@PostMapping("/reply-contact/{contactId}")
	public ResponseEntity<?> replyToContactMessage(
	        @PathVariable Integer contactId,
	        @Valid @RequestBody ReplyRequestDto request
	) {
System.out.println("reply. api ...........");
	    try {

	        ContactDto contact = serv.replyToContactMessage(
	            contactId,
	            request
	        );

	        return ResponseEntity.ok(Map.of(
	            "status", "success",
	            "message", "Reply email sent successfully.",
	            "contact", contact
	        ));

	    } catch (EntityNotFoundException e) {

	        return ResponseEntity.status(404).body(Map.of(
	            "status", "failed",
	            "message", e.getMessage()
	        ));

	    } catch (IllegalStateException e) {

	        return ResponseEntity.status(409).body(Map.of(
	            "status", "failed",
	            "message", e.getMessage()
	        ));

	    } catch (RuntimeException e) {

	        return ResponseEntity.internalServerError().body(Map.of(
	            "status", "failed",
	            "message", "Unable to send reply email. Please try again."
	        ));
	    }
	}
	
	@GetMapping("/fetch-contact-message/{contactId}")
	public ResponseEntity<?> getContactMessage(
	        @PathVariable Integer contactId) {

	    ContactDto contact = serv.getContactMessageById(contactId);

	    if (contact == null) {
	        return ResponseEntity.status(404).body(Map.of(
	            "status", "failed",
	            "message", "Contact message not found."
	        ));
	    }

	    return ResponseEntity.ok(Map.of(
	        "status", "success",
	        "message", "Contact message fetched successfully.",
	        "contact", contact
	    ));
	}
	
	@DeleteMapping("/delete-contacts")
	public ResponseEntity<?> bulkDeleteContacts(
	        @RequestBody List<Integer> contactIds
	       ) {

	    if (contactIds == null || contactIds.isEmpty()) {
	        return ResponseEntity.badRequest().body(Map.of(
	            "status", "error",
	            "message", "Please select at least one contact message to delete."
	        ));
	    }

	    // Remove duplicate IDs
	    List<Integer> uniqueIds =contactIds.stream()
	            .distinct()
	            .toList();

	    serv.bulkDeleteContactMessages(contactIds);
	    return ResponseEntity.ok(Map.of(
	        "status", "success",
	        "message", uniqueIds.size() + " contact messages accounts have been successfully deleted.",
	        "deletedCount", uniqueIds.size()
	    ));
	}
	

}
