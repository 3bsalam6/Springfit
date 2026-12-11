package com.springfit.userservice.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Authentication response containing JWT token and user information")
public record AuthResponse(

        @Schema(
                description = "JWT access token used to authenticate protected requests",
                example = "eyJhbGciOiJIUzI1NiJ9..."
        )
        String token,

        @Schema(description = "Authenticated user's information")
        UserResponse user
) {}