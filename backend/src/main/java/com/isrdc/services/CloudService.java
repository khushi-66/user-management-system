package com.isrdc.services;

import java.io.IOException;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;



@Service
public class CloudService {
    @Autowired
    private  Cloudinary cloudinary;

   

    public Map<String, String> uploadImage(MultipartFile file) throws IOException {

        System.out.println("Cloudinary upload method called");

        try {
            System.out.println("File name: " + file.getOriginalFilename());
            System.out.println("File size: " + file.getSize());
            System.out.println("Content type: " + file.getContentType());

            Map uploadResult = cloudinary.uploader().upload(
                file.getBytes(),
                ObjectUtils.asMap(
                    "folder", "ums/profile-pictures",
                    "resource_type", "image"
                )
            );

            System.out.println("Cloudinary upload successful!");
            System.out.println("Secure URL: " + uploadResult.get("secure_url"));
            System.out.println("Public ID: " + uploadResult.get("public_id"));

            return uploadResult;

        } catch (Exception e) {
            System.out.println("CLOUDINARY UPLOAD ERROR:");
            e.printStackTrace();
            throw new RuntimeException("Cloudinary upload failed: " + e.getMessage(), e);
        }
    }

    public void deleteImage(String publicId) {

        try {

            if (publicId != null && !publicId.isBlank()) {

                cloudinary.uploader().destroy(
                        publicId,
                        ObjectUtils.asMap("resource_type", "image")
                );
            }

        } catch (Exception e) {

            throw new RuntimeException(
                    "Cloudinary image deletion failed", e
            );
        }
    }
}
