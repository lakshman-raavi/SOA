package com.onlineexam.auth.dto;

import com.onlineexam.auth.entity.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "Request to update a user's role or status")
public class UpdateUserRequest {

    @Schema(description = "New role for the user", example = "FACULTY")
    private Role role;

    @Schema(description = "New status for the user (ACTIVE or DISABLED)", example = "ACTIVE")
    private String status;
}
