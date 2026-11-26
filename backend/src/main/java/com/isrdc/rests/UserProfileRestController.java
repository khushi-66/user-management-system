package com.isrdc.rests;

import java.io.IOException;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.isrdc.services.NotificationService;
import com.isrdc.services.UserProfileService;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class UserProfileRestController {
@Autowired
private UserProfileService profileServ;

@Autowired 
private NotificationService notServ;

@PostMapping(
        value = "/update-profile-pic",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> updateProfilePic(
            @RequestParam("photo") MultipartFile photo,
            @RequestParam("profileId") Integer profileId) throws IOException {

        System.out.println("UPLOAD API CALLED");

        String imageUrl=   profileServ.uploadProfilePhoto(profileId, photo);
        long count=notServ.unReadNotificationCount(profileId, "no");
        
         return ResponseEntity.ok(Map.of(
         		"profileUrl",imageUrl,
         		"unReadNotifications",count,
         		"status","successfull"
         		));
                
                    
        }
    

    @PostMapping(
        value = "/upload-profile-pic",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadProfilePic(
            @RequestParam("photo") MultipartFile photo,
            @RequestParam("profileId") Integer profileId) throws IOException {

        System.out.println("UPLOAD API CALLED");

    String imageUrl=   profileServ.uploadProfilePhoto(profileId, photo);
    System.out.println("uploadprofile method ended...."+imageUrl);
   long count=notServ.unReadNotificationCount(profileId, "no");
   
    return ResponseEntity.ok(Map.of(
    		"profileUrl",imageUrl,
    		"unReadNotifications",count,
    		"status","successfull"
    		));
                    
        }
    
    @DeleteMapping(
             "/remove-profile-pic/{profileId}"
            
        )
        public ResponseEntity<?> removeProfilePic(
                @PathVariable("profileId") Integer profileId) throws IOException {

            System.out.println("delete API CALLED");
            try {
                System.out.println("BEFORE SERVICE CALL");

                profileServ.deleteImage(profileId);

                System.out.println("AFTER SERVICE CALL");

            } catch (Exception e) {
                e.printStackTrace();
            }
            
            long count=notServ.unReadNotificationCount(profileId, "no");
            System.out.println(" delte api end count  "+count);
                return ResponseEntity.ok(Map.of("status","successfull",
                		"unReadNotifications",count));
                        
            }
    }
