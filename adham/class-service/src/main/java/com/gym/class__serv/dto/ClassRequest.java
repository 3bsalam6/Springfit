package com.gym.class__serv.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record ClassRequest(
        @NotBlank(message ="name is required") String name,
        String description,
        @NotNull(message = "startTime is required")
        @Future(message = "startTime must future") LocalDateTime startTime,
        @NotNull(message = "enter endTime ") LocalDateTime endTime,
        @Positive(message = "capacity > 0")int capacity,
        @NotNull(message = "enter price")
        @PositiveOrZero(message ="price no negative") BigDecimal price) {
}