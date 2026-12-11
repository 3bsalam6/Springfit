package com.springfit.booking_service.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.springfit.booking_service.entity.BookingStatus;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class BookingResponse {



    private Long id;
    private Long userId;
    private Long classId;
    private LocalDateTime classStartsAt;
    private LocalDateTime createdAt;
    private BookingStatus status;
    private LocalDateTime updatedAt;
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
