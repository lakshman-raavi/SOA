package com.onlineexam.auth.controller;

import com.onlineexam.auth.entity.Role;
import com.onlineexam.auth.entity.User;
import com.onlineexam.auth.repository.UserRepository;
import com.onlineexam.auth.security.JwtUtil;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private UserController userController;

    @Test
    @DisplayName("Should return all users when requester has ADMIN role")
    void shouldReturnAllUsersForAdmin() {
        String tokenHeader = "Bearer admin.jwt.token";
        when(jwtUtil.extractRole("admin.jwt.token")).thenReturn("ADMIN");

        List<User> userList = List.of(
                User.builder().userId(1L).username("admin").role(Role.ADMIN).build(),
                User.builder().userId(2L).username("student").role(Role.STUDENT).build()
        );
        when(userRepository.findAll()).thenReturn(userList);

        ResponseEntity<List<User>> response = userController.getAllUsers(tokenHeader);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(2, response.getBody().size());
        verify(userRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Should deny access to getAllUsers when requester has STUDENT role")
    void shouldDenyAccessToUsersForNonAdmin() {
        String tokenHeader = "Bearer student.jwt.token";
        when(jwtUtil.extractRole("student.jwt.token")).thenReturn("STUDENT");

        RuntimeException exception = assertThrows(RuntimeException.class, () ->
                userController.getAllUsers(tokenHeader)
        );

        assertTrue(exception.getMessage().contains("ADMIN role required"));
        verify(userRepository, never()).findAll();
    }

    @Test
    @DisplayName("Should update user status successfully when requester is ADMIN")
    void shouldUpdateUserStatusWhenAdmin() {
        String tokenHeader = "Bearer admin.jwt.token";
        when(jwtUtil.extractRole("admin.jwt.token")).thenReturn("ADMIN");

        User user = User.builder()
                .userId(15L)
                .username("student1")
                .status("ACTIVE")
                .role(Role.STUDENT)
                .build();

        when(userRepository.findById(15L)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ResponseEntity<User> response = userController.updateUserStatus(15L, "DISABLED", tokenHeader);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("DISABLED", response.getBody().getStatus());
        verify(userRepository, times(1)).save(user);
    }

    @Test
    @DisplayName("Should throw exception when updating non-existent user status")
    void shouldThrowExceptionWhenUserNotFound() {
        String tokenHeader = "Bearer admin.jwt.token";
        when(jwtUtil.extractRole("admin.jwt.token")).thenReturn("ADMIN");
        when(userRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () ->
                userController.updateUserStatus(999L, "DISABLED", tokenHeader)
        );
        verify(userRepository, never()).save(any(User.class));
    }
}
