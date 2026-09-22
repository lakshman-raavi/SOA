package com.onlineexam.auth.dto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Authentication response with JWT token")
public class AuthResponse {
    @Schema(description = "JWT authentication token")
    private String token;
    @Schema(description = "User ID", example = "1")
    private Long userId;
    @Schema(description = "Username", example = "john_doe")
    private String username;
    @Schema(description = "User role", example = "STUDENT")
    private String role;
}
