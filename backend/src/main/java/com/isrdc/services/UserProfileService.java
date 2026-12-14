package com.isrdc.services;
import org.springframework.transaction.annotation.Transactional;
import java.io.IOException;

import java.util.Map;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;
import com.isrdc.dtos.UserDto;
import com.isrdc.dtos.UserProfileDto;
import com.isrdc.entities.User;
import com.isrdc.entities.UserProfile;
import com.isrdc.events.UserDataPublisher;
import com.isrdc.repos.UserProfileRepo;
import com.isrdc.repos.UserRepo;



@Service
public class UserProfileService {
	@Autowired
	private UserDataPublisher eventPublisher;
	@Autowired
	private UserProfileRepo repo;
	@Autowired 
	private UserRepo userRepo;
	@Autowired
	private CloudService cloudServ;
	@Autowired
	private NotificationService notServ;
	@Autowired 
	private ActivityService actServ;
	
	
	@Transactional
	public UserProfileDto addUserProfile(Integer userId, UserProfileDto dto) {

	    try {
	     
	       UserProfile updatedProfile  = saveUserProfile(dto.getProfileId(),dto);
	       UserProfileDto profileDto=new UserProfileDto();
	       BeanUtils.copyProperties(updatedProfile, profileDto);
	       
     User user=     userRepo.findById(userId).get();
	       // Update relationship in User object
	       user.setUserProfile(updatedProfile);

	       // Convert complete User object into UserDto
	      userRepo.save(user);
	     
	        notServ.createNotification(
	            userId,
	            "Profile Updated Successfully",
	            "Your profile information has been saved successfully. Your personal and professional details are now up to date."
	        );
	        notServ.createAdminNotification(
	        	    "User Profile Updated",
	        	    user.getName() + " has successfully updated their profile information on CareerPilot AI."
	        	);

	        actServ.createActivity(
	            userId,
	            "You successfully added and saved your profile information.",
	            "Profile Information Updated"
	        );

	        System.out.println("User profile updated successfully.");
       return profileDto;
	    } catch (Exception e) {
              System.out.println("exception in addUserProfile method ----->   "+e);
	        e.printStackTrace();
	        throw e;
	    }
	    
	   
	}
	
	
	@Transactional
	public double calculateProfilePercentage(Integer profileId) {

	    UserProfileDto profile = findUserProfile(profileId);
           User user= userRepo.findById(profileId).get();
	    if (profile == null) {
	        return 0.0;
	    }

	    int totalFields = 7;
	    int completedFields = 0;

	    if (user.getName() != null && !user.getName().isBlank())
	        completedFields++;

	    if (user.getEmail() != null && !user.getEmail().isBlank())
	        completedFields++;

	    if (user.getPhone() != null && !user.getPhone().isBlank())
	        completedFields++;

	    if (profile.getProfession() != null && !profile.getProfession().isBlank())
	        completedFields++;

	    if (profile.getBio() != null && !profile.getBio().isBlank())
	        completedFields++;

	    if (profile.getAddress() != null && !profile.getAddress().isBlank())
	        completedFields++;

	    if (profile.getSkills() != null && !profile.getSkills().isEmpty())
	        completedFields++;

	    return (double) Math.round((completedFields * 100.0) / totalFields);
	}
	
	@Transactional
	public UserProfile saveUserProfile(Integer userId, UserProfileDto dto) {
try {
	    UserProfile userProfile = repo.findById(userId)
	        .orElseThrow(() -> new RuntimeException("Profile not found"));
       userProfile.setAge(dto.getAge());
	    userProfile.setDob(dto.getDob());
	    userProfile.setProfession(dto.getProfession());
	    userProfile.setCareerInterests(dto.getCareerInterests());
	    userProfile.setSkills(dto.getSkills());
	    userProfile.setAddress(dto.getAddress());
	    userProfile.setBio(dto.getBio());
	    eventPublisher.publish(userId);
	    return repo.save(userProfile);
	   
	}catch(Exception e) {
		 throw e;
	}
}
	
	@Transactional
	public UserProfileDto findUserProfile(Integer id) {

	    UserProfile userProfile = repo.findById(id)
	        .orElseThrow(() ->
	            new RuntimeException("User Profile not found with ID: " + id)
	        );

	    UserProfileDto dto = new UserProfileDto();

	    BeanUtils.copyProperties(userProfile, dto);

	    return dto;
	}


	@Transactional
	public String uploadProfilePhoto(
	        Integer profileId,
	        MultipartFile photo) throws IOException {

	    // 1. Validate image
	    if (photo == null || photo.isEmpty()) {
	        throw new IllegalArgumentException(
	                "Please select an image."
	        );
	    }

	    // 2. Validate content type
	    String contentType = photo.getContentType();

	    if (contentType == null ||
	            !contentType.matches("image/(jpeg|png|webp)")) {

	        throw new IllegalArgumentException(
	                "Only JPG, PNG and WEBP images are allowed."
	        );
	    }

	    // 3. Validate file size (5 MB)
	    if (photo.getSize() > 5 * 1024 * 1024) {
	        throw new IllegalArgumentException(
	                "Image size must be less than 5 MB."
	        );
	    }

	    // 4. Find user profile
	    UserProfile profile = repo.findById(profileId)
	            .orElseThrow(() ->
	                    new RuntimeException("User profile not found.")
	            );

	    // IMPORTANT: Get old public ID BEFORE uploading new image
	    String oldPublicId = profile.getPublicProfileId();

	    // 5. Upload new image to Cloudinary
	    Map<String, String> uploadResult;

	    try {

	        System.out.println("Cloudinary upload started...");

	        uploadResult = cloudServ.uploadImage(photo);
            System.out.println("Cloudinary upload completed.");
	        
	        notServ.createNotification(profile.getUser().getUserId(), "Profile Photo Uploaded Successfully", "Your profile photo has been uploaded successfully. Your profile now has a new look.");
	        actServ.createActivity(profile.getUser().getUserId(), "Uploaded a new profile photo.", "PROFILE_PHOTO_UPLOADED");
	        notServ.createAdminNotification(
	        	    "Profile Photo Uploaded",
	        	    profile.getUser().getName() + " has successfully uploaded a new profile photo."
	        	);
	    } catch (IOException e) {

	        System.err.println("Cloudinary upload failed: " + e.getMessage());

	        throw new RuntimeException(
	                "Unable to upload profile photo to Cloudinary.",
	                e
	        );
	    }

	    // 6. Get Cloudinary response
	    String imageUrl = (String) uploadResult.get("secure_url");

	    String newPublicId = (String) uploadResult.get("public_id");

	    if (imageUrl == null || newPublicId == null) {
	        throw new RuntimeException(
	                "Cloudinary did not return image URL or public ID."
	        );
	    }

	    // 7. Update profile details
	    profile.setProfileUrl(imageUrl);

	    profile.setPublicProfileId(newPublicId);

	    // 8. Save details in MySQL
	    repo.saveAndFlush(profile);

	    // 9. Delete previous image AFTER successful database save
	    if (oldPublicId != null && !oldPublicId.isBlank()) {

	        try {

	            cloudServ.deleteImage(oldPublicId);

	            System.out.println("Old profile image deleted successfully.");

	        } catch (Exception e) {
               
	            System.err.println(
	                    "Old profile image cleanup failed: " + e.getMessage()
	            );
	            throw new RuntimeException(""+e);
	        }
	    }

	    // 10. Return response
	    return  imageUrl;
	         
	    
	}
	
	@Transactional
	public String updateProfilePhoto(
	        Integer profileId,
	        MultipartFile photo) throws IOException {

	    // 1. Validate image
	    if (photo == null || photo.isEmpty()) {
	        throw new IllegalArgumentException(
	                "Please select an image."
	        );
	    }

	    // 2. Validate content type
	    String contentType = photo.getContentType();

	    if (contentType == null ||
	            !contentType.matches("image/(jpeg|png|webp)")) {

	        throw new IllegalArgumentException(
	                "Only JPG, PNG and WEBP images are allowed."
	        );
	    }

	    // 3. Validate file size (5 MB)
	    if (photo.getSize() > 5 * 1024 * 1024) {
	        throw new IllegalArgumentException(
	                "Image size must be less than 5 MB."
	        );
	    }

	    // 4. Find user profile
	    UserProfile profile = repo.findById(profileId)
	            .orElseThrow(() ->
	                    new RuntimeException("User profile not found.")
	            );

	    // IMPORTANT: Get old public ID BEFORE uploading new image
	    String oldPublicId = profile.getPublicProfileId();

	    // 5. Upload new image to Cloudinary
	    Map<String, String> uploadResult;

	    try {

	        System.out.println("Cloudinary update started...");

	        uploadResult = cloudServ.uploadImage(photo);
            System.out.println("Cloudinary updated completed.");
	        
	        notServ.createNotification(profile.getUser().getUserId(), "Profile Photo Updated Successfully", "Your profile photo has been updated successfully. Your profile now has a new look.");
	        actServ.createActivity(profile.getUser().getUserId(), "Updated profile photo.", "PROFILE_PHOTO_UPDATED");
	        notServ.createAdminNotification(
	        	    "Profile Photo Updated",
	        	    profile.getUser().getName() + " has successfully updated their profile photo."
	        	);
	    } catch (IOException e) {

	        System.err.println("Cloudinary upload failed: " + e.getMessage());

	        throw new RuntimeException(
	                "Unable to upload profile photo to Cloudinary.",
	                e
	        );
	    }

	    // 6. Get Cloudinary response
	    String imageUrl = (String) uploadResult.get("secure_url");

	    String newPublicId = (String) uploadResult.get("public_id");

	    if (imageUrl == null || newPublicId == null) {
	        throw new RuntimeException(
	                "Cloudinary did not return image URL or public ID."
	        );
	    }

	    // 7. Update profile details
	    profile.setProfileUrl(imageUrl);

	    profile.setPublicProfileId(newPublicId);

	    // 8. Save details in MySQL
	    repo.saveAndFlush(profile);

	    // 9. Delete previous image AFTER successful database save
	    if (oldPublicId != null && !oldPublicId.isBlank()) {

	        try {

	            cloudServ.deleteImage(oldPublicId);

	            System.out.println("Old profile image deleted successfully.");

	        } catch (Exception e) {

	            System.err.println(
	                    "Old profile image cleanup failed: " + e.getMessage()
	            );
	        }
	    }

	    // 10. Return response
	    return  imageUrl ;
	            
	    
	}
	
	@Transactional
	public void deleteImage(Integer profileId) {

	    UserProfile profile = repo.findById(profileId)
	            .orElseThrow(() ->
	                    new RuntimeException("User profile not found.")
	            );

	    String oldPublicId = profile.getPublicProfileId();

	    if (oldPublicId != null && !oldPublicId.isBlank()) {
               try {
            	   cloudServ.deleteImage(oldPublicId);
         profile.setProfileUrl(null);
	    profile.setPublicProfileId(null);
	    notServ.createNotification(profile.getUser().getUserId(), "Profile Photo Removed Successfully", "Your profile photo has been removed successfully. Your default profile avatar is now displayed.");
        actServ.createActivity(profile.getUser().getUserId(), "Removed the profile photo.", "PROFILE_PHOTO_REMOVED");
        notServ.createAdminNotification(
        	    "Profile Photo Removed",
        	   profile.getUser().getName() + " has removed their profile photo from CareerPilot AI."
        	);
        System.out.println("deleteImage method ended ");
	    // 3. Updated profile save
	    repo.save(profile);
	    System.out.println("profile saved ");
               }catch(Exception e) {
            	   throw new RuntimeException("Profile image deletion failed", e);
               }
	        
               System.out.println("SERVICE METHOD END");
	    }

	    
	   
	}
	}

