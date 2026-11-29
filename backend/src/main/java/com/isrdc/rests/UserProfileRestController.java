package com.isrdc.rests;

import java.io.IOException;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.isrdc.dtos.UserDto;
import com.isrdc.dtos.UserProfileDto;
import com.isrdc.services.NotificationService;
import com.isrdc.services.UserProfileService;
import com.isrdc.services.UserService;

import jakarta.validation.Valid;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class UserProfileRestController {
@Autowired
private UserProfileService profileServ;
@Autowired
private UserService userServ;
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
    

    @PutMapping("/add-profile/{name}")
    public ResponseEntity<?> addUserProfile(
        @Valid  @RequestBody UserProfileDto dto,
           BindingResult res,
            @PathVariable("name") String name) 
    {
      System.out.println("hasError  "+res.hasErrors());
        System.out.println("STEP 1: Controller started");
            try {
            	if(!res.hasErrors()) {  
       		 System.out.println("STEP 2: Updating user name");
              userServ.updateUser(dto.getProfileId(), name);
                System.out.println("STEP 3: User name updated successfully   dto = "+dto);
             UserProfileDto userProfile= profileServ.addUserProfile(dto.getProfileId(), dto);
              UserDto user=   userServ.findUserById(dto.getProfileId());
           System.out.println("STEP 4: Profile updated successfully"+dto);
 long count = notServ.unReadNotificationCount(dto.getProfileId(), "no");
System.out.println("STEP 5: Notification count fetched   name "+user.getName());
return ResponseEntity.ok(Map.of(
                        "status", "success"
                       , "unReadNotifications", count,
                       "profile",userProfile,
                       "name",user.getName()
                ));}
               } catch (Exception e) {

           System.out.println("ERROR IN ADD PROFILE CONTROLLER  "+e);
          
           e.printStackTrace();
   

          return ResponseEntity.internalServerError().body(
                 Map.of(
                           "status", "error",
                           "message", e.getMessage()
                   )
           );
       }
            return ResponseEntity.ok(Map.of(
                    "status", "unsuccess",
                     "message","profile are not updated"
                  
            ));
       
    }
}
