package com.gym.class__serv.dto;

import com.gym.class__serv.entity.ClassStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "Response containing gym class information")
public record ClassResponse(

        @Schema(description = "Unique class ID", example = "1")
        Long id,

        @Schema(description = "Name of the gym class", example = "Yoga")
        String name,

        @Schema(description = "Description of the gym class", example = "Beginner yoga session")
        String description,

        @Schema(description = "ID of the coach who created the class", example = "5")
        Long coachId,

        @Schema(description = "Class start date and time", example = "2027-01-15T10:00:00")
        LocalDateTime startTime,

        @Schema(description = "Class end date and time", example = "2027-01-15T11:00:00")
        LocalDateTime endTime,

        @Schema(description = "Maximum number of participants", example = "20")
        int capacity,

        @Schema(description = "Number of booked participants", example = "8")
        int bookedCount,

        @Schema(description = "Class price", example = "150.00")
        BigDecimal price,

        @Schema(description = "Current class status", example = "SCHEDULED")
        ClassStatus status
) {
}