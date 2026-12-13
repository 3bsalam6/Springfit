package com.springfit.userservice.dto;

import com.springfit.userservice.entity.Role;
import com.springfit.userservice.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "User information returned by the API")
public record UserResponse(

        @Schema(description = "Unique user ID", example = "1")
        Long id,

        @Schema(description = "User's full name", example = "Ahmed Mohamed")
        String fullName,

        @Schema(description = "User's email address", example = "ahmed@example.com")
        String email,

        @Schema(description = "User's role", example = "USER")
        Role role,

        @Schema(description = "Indicates whether the account is active", example = "true")
        boolean active

) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.isActive()
        );
    }
}