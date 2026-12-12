package com.gym.class__serv.dto;

import com.gym.class__serv.entity.ClassStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ClassResponse(
        Long id,
        String name,
        String description,
        Long coachId,
        LocalDateTime startTime,
        LocalDateTime endTime,
        int capacity,
        int bookedCount,
        BigDecimal price,
        ClassStatus status) {
}
