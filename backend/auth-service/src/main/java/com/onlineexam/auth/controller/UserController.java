package com.onlineexam.auth.controller;

import com.onlineexam.auth.entity.User;
import com.onlineexam.auth.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "User Management", description = "Admin user management APIs")
public class UserController {

    private final UserRepository userRepository;
    private final com.onlineexam.auth.security.JwtUtil jwtUtil;

    @GetMapping
    @Operation(summary = "Get all users", description = "Returns all registered users. Restricted to ADMIN.")
    public ResponseEntity<List<User>> getAllUsers(@RequestHeader("Authorization") String token) {
        validateAdmin(token);
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PutMapping("/{userId}/status")
    @Operation(summary = "Update user status", description = "Updates a user's status (ACTIVE/DISABLED). Restricted to ADMIN.")
    public ResponseEntity<User> updateUserStatus(@PathVariable Long userId, @RequestParam String status, @RequestHeader("Authorization") String token) {
        validateAdmin(token);
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus(status);
        return ResponseEntity.ok(userRepository.save(user));
    }

    private void validateAdmin(String token) {
        String jwt = token.substring(7);
        String role = jwtUtil.extractRole(jwt);
        if (!"ADMIN".equals(role)) {
            throw new RuntimeException("Access Denied: ADMIN role required");
        }
    }
}
