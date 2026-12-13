package com.springfit.userservice.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Request body for registering a new user")
public record RegisterRequest(

        @Schema(
                description = "User's full name",
                example = "Ahmed Mohamed",
                minLength = 2,
                maxLength = 100
        )
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
        String fullName,

        @Schema(
                description = "User's email address",
                example = "ahmed@example.com"
        )
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        String email,

        @Schema(
                description = "User's password (minimum 8 characters)",
                example = "Password123",
                minLength = 8,
                maxLength = 100
        )
        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 100, message = "Password must be at least 8 characters")
        String password
) {}