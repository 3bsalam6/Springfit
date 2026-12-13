package com.springfit.membershipservice.entity;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Possible membership statuses")
public enum MembershipStatus {

    @Schema(description = "Membership is currently active")
    ACTIVE,

    @Schema(description = "Membership has expired")
    EXPIRED,

    @Schema(description = "Membership was cancelled")
    CANCELLED
}