package com.springfit.booking_service.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Schema(description = "Entity representing a class booking")
@Entity
@Table(name = "bookings")
public class Booking {

    @Schema(description = "Unique booking ID", example = "1")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Schema(description = "ID of the user who made the booking", example = "5")
    @Column(nullable = false)
    private Long userId;

    @Schema(description = "ID of the booked class", example = "2")
    @Column(nullable = false)
    private Long classId;

    @Schema(description = "Date and time when the class starts", example = "2026-12-15T18:00:00")
    @Column(nullable = false)
    private LocalDateTime classStartsAt;

    @Schema(description = "Date and time when the booking was created", example = "2026-12-12T20:00:00")
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Schema(description = "Current booking status", example = "CONFIRMED")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BookingStatus status;

    @Schema(description = "Date and time when the booking was last updated", example = "2026-12-12T20:30:00")
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Schema(description = "Date and time when the booking was cancelled", example = "2026-12-12T20:45:00")
    @Column
    private LocalDateTime cancelledAt;

    @Schema(description = "Version used for optimistic locking", example = "0")
    @Version
    private Long version;

    public Booking() {
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;
        if (status == null) {
            status = BookingStatus.CONFIRMED;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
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

    public Long getVersion() {
        return version;
    }

    public void setVersion(Long version) {
        this.version = version;
    }
}