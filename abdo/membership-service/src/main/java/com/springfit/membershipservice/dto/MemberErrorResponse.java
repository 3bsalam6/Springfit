package com.springfit.membershipservice.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Map;

@Schema(description = "Standard error response returned by Membership Service")
public record MemberErrorResponse(

        @Schema(description = "HTTP status code", example = "400")
        int status,

        @Schema(description = "General error message", example = "Validation failed")
        String message,

        @Schema(
                description = "Details of validation errors",
                example = "{\"name\":\"Plan name is required\"}"
        )
        Map<String, String> errors
) {
}