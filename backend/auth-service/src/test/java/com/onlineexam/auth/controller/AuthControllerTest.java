package com.onlineexam.auth.controller;

import com.onlineexam.auth.dto.AuthResponse;
import com.onlineexam.auth.dto.LoginRequest;
import com.onlineexam.auth.dto.RegisterRequest;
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
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthController authController;

    @Test
    @DisplayName("Should successfully register a new user with hashed password")
    void shouldRegisterNewUserSuccessfully() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("john_doe");
        request.setEmail("john@example.com");
        request.setPassword("PlainPassword123");
        request.setRole(Role.STUDENT);

        when(userRepository.existsByUsername("john_doe")).thenReturn(false);
        when(userRepository.existsByEmail("john@example.com")).thenReturn(false);
        when(passwordEncoder.encode("PlainPassword123")).thenReturn("hashedPasswordXYZ");

        ResponseEntity<?> response = authController.register(request);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals("User registered successfully!", response.getBody());
        verify(userRepository, times(1)).save(argThat(user ->
                user.getUsername().equals("john_doe") &&
                user.getPassword().equals("hashedPasswordXYZ") &&
                user.getRole() == Role.STUDENT &&
                user.getStatus().equals("ACTIVE")
        ));
    }

    @Test
    @DisplayName("Should reject registration when username is already taken")
    void shouldRejectRegistrationWhenUsernameTaken() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("existing_user");
        request.setEmail("new@example.com");
        request.setPassword("Secret123");
        request.setRole(Role.STUDENT);

        when(userRepository.existsByUsername("existing_user")).thenReturn(true);

        ResponseEntity<?> response = authController.register(request);

        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
        assertEquals("Username is already taken!", response.getBody());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should reject registration when email is already in use")
    void shouldRejectRegistrationWhenEmailInUse() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("unique_user");
        request.setEmail("existing@example.com");
        request.setPassword("Secret123");
        request.setRole(Role.FACULTY);

        when(userRepository.existsByUsername("unique_user")).thenReturn(false);
        when(userRepository.existsByEmail("existing@example.com")).thenReturn(true);

        ResponseEntity<?> response = authController.register(request);

        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
        assertEquals("Email is already in use!", response.getBody());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should successfully authenticate valid credentials and return JWT AuthResponse")
    void shouldLoginSuccessfully() {
        LoginRequest request = new LoginRequest();
        request.setUsername("student1");
        request.setPassword("Password@123");

        User user = User.builder()
                .userId(10L)
                .username("student1")
                .role(Role.STUDENT)
                .build();

        when(userRepository.findByUsername("student1")).thenReturn(Optional.of(user));
        when(jwtUtil.generateToken(user)).thenReturn("mocked.jwt.token");

        ResponseEntity<AuthResponse> response = authController.login(request);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("mocked.jwt.token", response.getBody().getToken());
        assertEquals(10L, response.getBody().getUserId());
        assertEquals("student1", response.getBody().getUsername());
        assertEquals("STUDENT", response.getBody().getRole());
        verify(authenticationManager, times(1)).authenticate(any(UsernamePasswordAuthenticationToken.class));
    }

    @Test
    @DisplayName("Should throw BadCredentialsException when login password is incorrect")
    void shouldThrowBadCredentialsExceptionWhenPasswordIncorrect() {
        LoginRequest request = new LoginRequest();
        request.setUsername("student1");
        request.setPassword("WrongPassword");

        doThrow(new BadCredentialsException("Bad credentials"))
                .when(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));

        assertThrows(BadCredentialsException.class, () -> authController.login(request));
        verify(userRepository, never()).findByUsername(anyString());
    }

    @Test
    @DisplayName("Should return user profile when valid Authorization header is passed")
    void shouldReturnProfileWithValidToken() {
        String tokenHeader = "Bearer valid.jwt.token";
        User user = User.builder()
                .userId(5L)
                .username("faculty_user")
                .email("faculty@example.com")
                .role(Role.FACULTY)
                .status("ACTIVE")
                .build();

        when(jwtUtil.extractUsername("valid.jwt.token")).thenReturn("faculty_user");
        when(userRepository.findByUsername("faculty_user")).thenReturn(Optional.of(user));

        ResponseEntity<?> response = authController.getProfile(tokenHeader);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(user, response.getBody());
    }
}
