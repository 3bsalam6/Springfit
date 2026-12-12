package com.springfit.booking_service.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.springfit.booking_service.entity.BookingStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

@Schema(description = "Response containing booking information")
@JsonInclude(JsonInclude.Include.NON_NULL)
public class BookingResponse {

    @Schema(description = "Unique booking ID", example = "1")
    private Long id;

    @Schema(description = "ID of the user who made the booking", example = "5")
    private Long userId;

    @Schema(description = "ID of the booked class", example = "2")
    private Long classId;

    @Schema(description = "Date and time when the class starts", example = "2026-12-15T18:00:00")
    private LocalDateTime classStartsAt;

    @Schema(description = "Date and time when the booking was created", example = "2026-12-12T20:00:00")
    private LocalDateTime createdAt;

    @Schema(description = "Current booking status", example = "CONFIRMED")
    private BookingStatus status;

    @Schema(description = "Date and time when the booking was last updated", example = "2026-12-12T20:30:00")
    private LocalDateTime updatedAt;

    @Schema(description = "Date and time when the booking was cancelled", example = "2026-12-12T20:45:00")
    private LocalDateTime cancelledAt;

    public BookingResponse() {}

    public BookingResponse(Long id, Long userId, Long classId, LocalDateTime classStartsAt, LocalDateTime createdAt, BookingStatus status, LocalDateTime updatedAt, LocalDateTime cancelledAt) {
        this.id = id;
        this.userId = userId;
        this.classId = classId;
        this.classStartsAt = classStartsAt;
        this.createdAt = createdAt;
        this.status = status;
        this.updatedAt = updatedAt;
        this.cancelledAt = cancelledAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getClassId() {
        return classId;
    }

    public void setClassId(Long classId) {
        this.classId = classId;
    }

    public LocalDateTime getClassStartsAt() {
        return classStartsAt;
    }

    public void setClassStartsAt(LocalDateTime classStartsAt) {
        this.classStartsAt = classStartsAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getCancelledAt() {
        return cancelledAt;
    }

    public void setCancelledAt(LocalDateTime cancelledAt) {
        this.cancelledAt = cancelledAt;
    }
}