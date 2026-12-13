package com.springfit.booking_service.entity;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Possible statuses of a booking")
public enum BookingStatus {

    @Schema(description = "Booking is confirmed")
    CONFIRMED,

    @Schema(description = "Booking has been cancelled")
    CANCELLED,

    @Schema(description = "Class has been completed")
    COMPLETED,

    @Schema(description = "User did not attend the class")
    NO_SHOW
}