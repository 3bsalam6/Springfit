package com.springfit.booking_service.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Schema(description = "Request data required to create a booking")
public class BookingRequest {

    @Schema(
            description = "ID of the class to book",
            example = "1",
            requiredMode = Schema.RequiredMode.REQUIRED
    )
    @NotNull(message = "ClassId is required")
    @Positive(message = "ClassId must be positive")
    private Long classId;

    @Schema(
            description = "Optional target member user ID (for ADMIN or COACH booking on behalf of a member)",
            example = "3"
    )
    @Positive(message = "UserId must be positive")
    private Long userId;

    public Long getClassId() {
        return classId;
    }

    public void setClassId(Long classId) {
        this.classId = classId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}