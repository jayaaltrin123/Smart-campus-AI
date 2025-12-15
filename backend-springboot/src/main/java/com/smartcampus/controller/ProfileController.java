package com.smartcampus.controller;

import com.smartcampus.model.ProfileDTO;
import com.smartcampus.model.User;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.security.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private User getCurrentUser(String token) {
        String email = jwtUtil.extractUsername(token.substring(7));
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getProfile(@RequestHeader("Authorization") String token) {
        User user = getCurrentUser(token);

        Map<String, Object> profile = new HashMap<>();
        profile.put("email", user.getEmail());
        profile.put("username", user.getUsername());
        profile.put("fullName", user.getFullName());
        profile.put("age", user.getAge());
        profile.put("phoneNumber", user.getPhoneNumber());
        profile.put("address", user.getAddress());
        profile.put("bio", user.getBio());
        profile.put("createdAt", user.getCreatedAt());
        profile.put("updatedAt", user.getUpdatedAt());

        return ResponseEntity.ok(profile);
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestHeader("Authorization") String token,
            @Valid @RequestBody ProfileDTO profileDTO) {

        User user = getCurrentUser(token);

        // Update only non-null fields
        if (profileDTO.getFullName() != null) {
            user.setFullName(profileDTO.getFullName());
        }
        if (profileDTO.getAge() != null) {
            user.setAge(profileDTO.getAge());
        }
        if (profileDTO.getPhoneNumber() != null) {
            user.setPhoneNumber(profileDTO.getPhoneNumber());
        }
        if (profileDTO.getAddress() != null) {
            user.setAddress(profileDTO.getAddress());
        }
        if (profileDTO.getBio() != null) {
            user.setBio(profileDTO.getBio());
        }

        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Profile updated successfully");
        response.put("profile", buildProfileMap(user));

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/field/{fieldName}")
    public ResponseEntity<Map<String, String>> clearField(
            @RequestHeader("Authorization") String token,
            @PathVariable String fieldName) {

        User user = getCurrentUser(token);

        try {
            switch (fieldName.toLowerCase()) {
                case "fullname":
                    user.setFullName(null);
                    break;
                case "age":
                    user.setAge(null);
                    break;
                case "phonenumber":
                    user.setPhoneNumber(null);
                    break;
                case "address":
                    user.setAddress(null);
                    break;
                case "bio":
                    user.setBio(null);
                    break;
                default:
                    return ResponseEntity.badRequest()
                            .body(Map.of("error", "Invalid field name"));
            }

            userRepository.save(user);

            return ResponseEntity.ok(Map.of("message", "Field cleared successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to clear field: " + e.getMessage()));
        }
    }

    private Map<String, Object> buildProfileMap(User user) {
        Map<String, Object> profile = new HashMap<>();
        profile.put("fullName", user.getFullName());
        profile.put("age", user.getAge());
        profile.put("phoneNumber", user.getPhoneNumber());
        profile.put("address", user.getAddress());
        profile.put("bio", user.getBio());
        return profile;
    }
}
