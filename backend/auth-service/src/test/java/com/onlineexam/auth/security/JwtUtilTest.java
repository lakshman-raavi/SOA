package com.onlineexam.auth.security;

import com.onlineexam.auth.entity.Role;
import com.onlineexam.auth.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private JwtUtil jwtUtil;
    private final String secretKey = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private final long jwtExpiration = 86400000L;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "secretKey", secretKey);
        ReflectionTestUtils.setField(jwtUtil, "jwtExpiration", jwtExpiration);
    }

    @Test
    @DisplayName("Should generate token and extract correct username and role")
    void shouldGenerateAndExtractClaimsCorrectly() {
        User user = User.builder()
                .userId(101L)
                .username("student1")
                .email("student1@example.com")
                .role(Role.STUDENT)
                .build();

        String token = jwtUtil.generateToken(user);
        assertNotNull(token);
        assertFalse(token.isBlank());

        assertEquals("student1", jwtUtil.extractUsername(token));
        assertEquals("STUDENT", jwtUtil.extractRole(token));
        Long extractedUserId = jwtUtil.extractClaim(token, claims -> claims.get("userId", Long.class));
        assertEquals(101L, extractedUserId);
    }

    @Test
    @DisplayName("Should validate token against user details successfully")
    void shouldValidateTokenAgainstUserDetails() {
        User user = User.builder()
                .userId(202L)
                .username("faculty1")
                .role(Role.FACULTY)
                .build();

        String token = jwtUtil.generateToken(user);
        CustomUserDetails userDetails = new CustomUserDetails(user);

        boolean isValid = jwtUtil.isTokenValid(token, userDetails);
        assertTrue(isValid);
    }

    @Test
    @DisplayName("Should reject token when username does not match user details")
    void shouldRejectTokenWhenUsernameMismatches() {
        User user1 = User.builder().userId(1L).username("user1").role(Role.STUDENT).build();
        User user2 = User.builder().userId(2L).username("user2").role(Role.STUDENT).build();

        String token = jwtUtil.generateToken(user1);
        CustomUserDetails user2Details = new CustomUserDetails(user2);

        boolean isValid = jwtUtil.isTokenValid(token, user2Details);
        assertFalse(isValid);
    }

    @Test
    @DisplayName("Should report invalid token when token is expired")
    void shouldReportInvalidWhenTokenIsExpired() {
        ReflectionTestUtils.setField(jwtUtil, "jwtExpiration", -1000L);

        User user = User.builder().userId(3L).username("expiredUser").role(Role.STUDENT).build();
        String token = jwtUtil.generateToken(user);
        CustomUserDetails userDetails = new CustomUserDetails(user);

        assertThrows(Exception.class, () -> jwtUtil.isTokenValid(token, userDetails));
    }
}
