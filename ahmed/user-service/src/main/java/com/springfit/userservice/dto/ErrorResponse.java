package com.springfit.userservice.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Map;

@Schema(description = "Standard error response returned by the API")
public record ErrorResponse(

        @Schema(description = "HTTP status code", example = "400")
        int status,

        @Schema(description = "General error message", example = "Validation failed")
        String message,

        @Schema(
                description = "Details of validation errors",
                example = "{\"email\":\"Email must be valid\", \"password\":\"Password is required\"}"
        )
        Map<String, String> errors
) {}