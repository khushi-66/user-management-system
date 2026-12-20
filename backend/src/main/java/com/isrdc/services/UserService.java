package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.isrdc.dtos.UserDto;


import com.isrdc.entities.Token;
import com.isrdc.entities.User;

import com.isrdc.events.UserDataPublisher;
import com.isrdc.repos.NotificationRepo;
import com.isrdc.repos.TokenRepo;
import com.isrdc.repos.UserRepo;
import com.isrdc.utils.EmailSender;
import com.isrdc.utils.TokenGenerator;

@Service
public class UserService {
	@Autowired
	private EmailSender sender;
	@Autowired
	private TokenGenerator tokGen;
	@Autowired
	private UserRepo userRepo;
	@Autowired
	   private NotificationService notServ;
	   @Autowired
	   private ActivityService actServ;
	 
	@Autowired 
	private TokenRepo tokRepo;
	@Autowired
	private UserDataPublisher eventPublisher;
	
	@Transactional
	public void updateLastloginUser(String email) {
		com.isrdc.entities.User user=userRepo.findByEmail(email);
		if(user == null)
		{
			throw new UsernameNotFoundException("User not found");
		}
		user.setLastloginAt(LocalDateTime.now());
		
		
		userRepo.save(user);
	}
	
	@Transactional
	public void updatePhone(Integer id,String phone ) {
		Optional<com.isrdc.entities.User>u= userRepo.findById(id);
		 if (u.isPresent()) {
			try {
			 com.isrdc.entities.User user= u.get();
			 System.out.println(user.getPassword());
				user.setPhone(phone);
				user.setPhoneVerificationStatus("PENDING");
				System.out.println(user.getPhone());
				userRepo.save(user);
				
			}catch(Exception e) {
					e.printStackTrace();
				}
		 }else {
			 throw new RuntimeException("User not found ");
		 }
		 
	}
	
	@Transactional
	public void updatePhoneVerificationStatus(Integer id) {
		Optional<com.isrdc.entities.User>u= userRepo.findById(id);
		 if (u.isPresent()) {
			try {
			 com.isrdc.entities.User user= u.get();
			 System.out.println(user.getPassword());
				
				user.setPhoneVerificationStatus("VERIFIED");
				System.out.println(user.getPhone());
				userRepo.save(user);
				  
				System.out.println("Saved");
				notServ.createNotification(
					    id,
					    "Phone Number Updated Successfully",
					    "Your new phone number has been successfully verified and updated on your account."
					);
				 notServ.createAdminNotification(
					        "User Account Deleted",
					       user.getName() + " has successfully verified and updated their phone number."
					    );
					actServ.createActivity(
					    id,
					    "Your phone number was successfully updated after OTP verification.",
					    "Phone Number Updated"
					);
			}catch(Exception e) {
					e.printStackTrace();
				}
		 }else {
			 throw new RuntimeException("User not found ");
		 }
		
		
	}
	
	@Transactional
	public void SendVerificationMail(String newemail,Integer userId) {
		try {
			User user = userRepo.findById(userId)
				    .orElseThrow(() -> new UsernameNotFoundException("User not found"));
			
			String token=tokGen.generateToken();
			System.out.println("Token = "+token);
			
			Token tokenObj = tokRepo.findByUser(user);

			if (tokenObj == null) {
			    tokenObj = new Token();
			    tokenObj.setUser(user);
			}
			 
				tokenObj.setToken(token);
				tokenObj.setExpiryTime(LocalDateTime.now().plusHours(24));
				user.setStatus("INACTIVE");
				tokenObj.setUser(user);
				user.setToken(tokenObj);
				 userRepo.save(user);
				
				 sender.sendEmailUpdateVerificationMail( user.getName(), token, newemail,userId);
				 notServ.createNotification(
						    user.getUserId(),
						    "Email Verification Required",
						    "A verification link has been sent to your new email address. Please check your inbox and verify your email to complete the email address update."
						);
				 notServ.createAdminNotification(
						    "New User Registered",
						    user.getName() + " has successfully registered on CareerPilot AI. An email verification link has been sent to their registered email address."
						);

				 actServ.createActivity(
						    user.getUserId(),
						    "A verification email was successfully sent to your new email address. Email address update is pending verification.",
						    "Email Update Verification Email Sent"
						);
			
		}catch(Exception e) {
			e.printStackTrace();
		}
		
	}
	
	@Transactional
	public void updateEmail(Integer id,String email ) {
		Optional<com.isrdc.entities.User>u= userRepo.findById(id);
		 if (u.isPresent()) {
			try {
			 com.isrdc.entities.User user= u.get();
			 System.out.println(user.getPassword());
				user.setEmail(email);
				user.setEmailVerificationStatus("PENDING");
				System.out.println(user.getEmail());
				userRepo.save(user);
				System.out.println("Saved");
				}catch(Exception e) {
					e.printStackTrace();
				}
		 }else {
			 throw new RuntimeException("User not found ");
		 }
		 
	}
	
	@Transactional
	public  void updateEmailVerificationStatus(Integer id) {
		Optional<com.isrdc.entities.User>u= userRepo.findById(id);
		 if (u.isPresent()) {
			try {
			 com.isrdc.entities.User user= u.get();
			 System.out.println(user.getPassword());
				user.setEmailVerificationStatus("VERIFIED");
				System.out.println(user.getEmail());
				userRepo.save(user);
				System.out.println("Saved");
				notServ.createNotification(
					    user.getUserId(),
					    "Email Address Updated Successfully",
					    "Your new email address has been successfully verified and updated on your account."
					);
				notServ.createAdminNotification(
					    "Email Address Updated",
					    user.getName() + " has successfully updated and verified their email address."
					);

					actServ.createActivity(
					    user.getUserId(),
					    "Your email address was successfully updated after email verification.",
					    "Email Address Updated"
					);
				
				}catch(Exception e) {
					e.printStackTrace();
				}
		 }else {
			 throw new RuntimeException("User not found ");
		 }
		 
		
	}
	
	@Transactional
	public String verifyUpdateEmail(String token) {

	    Token tokObj = tokRepo.findByToken(token);

	    // 1. Check whether token exists
	    if (tokObj == null) {
	        return "invalid-email";
	    }

	    // 2. Check token expiry
	    if (LocalDateTime.now().isAfter(tokObj.getExpiryTime())) {
	        return "expired-email";
	    }

	    // 3. Get user only after checking token
	    com.isrdc.entities.User user = tokObj.getUser();

	    if (user == null) {
	        return "invalid-email";
	    }

	    // 4. Check whether email is already verified
	    if ("Active".equals(user.getStatus())) {
	        return "alreadyverified-email";
	    }

	    // 5. Verify email
	    user.setStatus("ACTIVE");
	    user.setToken(null);

	    tokObj.setUser(null);

	    userRepo.save(user);
	    tokRepo.delete(tokObj);
	  
	    return "verified-email";
	}
	
	@Transactional
	public void updatePassword(String password,Integer id ) {
		Optional<com.isrdc.entities.User>u= userRepo.findById(id);
		 if (u.isPresent()) {
			try {
			 com.isrdc.entities.User user= u.get();
			 System.out.println(user.getPassword());
				user.setPassword(password);
				user.setPasswordChangeRequired(false);
				System.out.println(user.getPassword());
				userRepo.save(user);
				System.out.println("Saved");
				Token tok = tokRepo.findByUser(user);

				user.setToken(null);
				userRepo.save(user);

				if (tok != null) {
				    tok.setUser(null);
				    tokRepo.delete(tok);
				}
				
				
			}catch(Exception e) {
					e.printStackTrace();
				}
		 }else {
			 throw new RuntimeException("User not found ");
		 }
		 
	}
	
	
	@Transactional
	public UserDto findUser(String email) {
		com.isrdc.entities.User  user=userRepo.findByEmail(email);
		UserDto userdto=new UserDto();
		BeanUtils.copyProperties(user, userdto);
		return userdto;
	}
	
	@Transactional
	public  void  deleteUser(Integer userId) {
		com.isrdc.entities.User  user=userRepo.findById(userId).get();
		if(user != null) {
			user.setStatus("DELETED");
			userRepo.save(user);
		}
		
	}
	
	@Transactional
	public UserDto findUserById(Integer id) {
		com.isrdc.entities.User  user=userRepo.findById(id).get();
		UserDto userdto=new UserDto();
		BeanUtils.copyProperties(user, userdto);
		return userdto;
	}
	
	
	@Transactional
	public void adminUpdateEmail(Integer userId, String email) {
	    User user = userRepo.findById(userId)
	            .orElseThrow(() -> new RuntimeException("User not found"));

	    user.setEmail(email);
	    user.setEmailVerificationStatus("VERIFIED");
	    if ("VERIFIED".equalsIgnoreCase(user.getEmailVerificationStatus())
	            && "VERIFIED".equalsIgnoreCase(user.getPhoneVerificationStatus())) {
	        user.setStatus("ACTIVE");
	        
	    }
	    userRepo.save(user);

	    actServ.createActivity(
	        userId,
	        "Your email address was updated by the administrator.",
	        "Email Address Updated By Admin"
	    );
	}

	@Transactional
	public void adminUpdatePhone(Integer userId, String phone) {
	    User user = userRepo.findById(userId)
	            .orElseThrow(() -> new RuntimeException("User not found"));

	    user.setPhone(phone);
	    user.setPhoneVerificationStatus("VERIFIED");
	    if ("VERIFIED".equalsIgnoreCase(user.getEmailVerificationStatus())
	            && "VERIFIED".equalsIgnoreCase(user.getPhoneVerificationStatus())) {
	        user.setStatus("ACTIVE");
	    }
	    userRepo.save(user);

	    actServ.createActivity(
	        userId,
	        "Your phone number was updated by the administrator.",
	        "Phone Number Updated By Admin"
	    );
	}
	@Transactional
	public UserDto findUserByToken(String token) {
		Token tokObj=tokRepo.findByToken(token);
		com.isrdc.entities.User user=tokObj.getUser();
		UserDto userdto=new UserDto();
		BeanUtils.copyProperties(user, userdto);
		return  userdto;
	}
	
	@Transactional
	public void updateUser(Integer userId,String name) {
		try {
		   User user = userRepo.findById(userId)
		            .orElseThrow(() ->
		                new RuntimeException("User not found with ID: " + userId)
		            );

		user.setName(name);
		
		userRepo.save(user);
		  eventPublisher.publish(userId);
		}catch(Exception e){
		System.out.println(e);
		e.printStackTrace();
		}
		}
	}


