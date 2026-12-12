package com.gym.class__serv.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "Request data for creating or updating a gym class")
public record ClassRequest(

        @Schema(description = "Name of the gym class", example = "Yoga")
        @NotBlank(message = "name is required")
        String name,

        @Schema(description = "Description of the gym class", example = "Beginner yoga session")
        String description,

        @Schema(description = "Class start date and time", example = "2027-01-15T10:00:00")
        @NotNull(message = "startTime is required")
        @Future(message = "startTime must future")
        LocalDateTime startTime,

        @Schema(description = "Class end date and time", example = "2027-01-15T11:00:00")
        @NotNull(message = "enter endTime")
        LocalDateTime endTime,

        @Schema(description = "Maximum number of participants", example = "20")
        @Positive(message = "capacity > 0")
        int capacity,

        @Schema(description = "Class price", example = "150.00")
        @NotNull(message = "enter price")
        @PositiveOrZero(message = "price no negative")
        BigDecimal price
) {
}