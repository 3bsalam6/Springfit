package com.springfit.userservice.dto;

import com.springfit.userservice.entity.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Admin request body for creating a user with a chosen role")
public record CreateUserRequest(

        @Schema(description = "User's full name", example = "Youssef Coach")
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
        String fullName,

        @Schema(description = "User's email address", example = "coach2@springfit.com")
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        String email,

        @Schema(description = "User's password (minimum 8 characters)", example = "Password123")
        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 100, message = "Password must be at least 8 characters")
        String password,

        @Schema(description = "Role assigned by Admin", example = "COACH")
        @NotNull(message = "Role is required")
        Role role
) {}
