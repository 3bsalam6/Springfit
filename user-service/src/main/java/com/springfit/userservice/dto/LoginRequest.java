package com.springfit.userservice.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Request body for user login")
public record LoginRequest(

        @Schema(
                description = "User's registered email address",
                example = "ahmed@example.com"
        )
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        String email,

        @Schema(
                description = "User's password",
                example = "Password123"
        )
        @NotBlank(message = "Password is required")
        String password
) {}