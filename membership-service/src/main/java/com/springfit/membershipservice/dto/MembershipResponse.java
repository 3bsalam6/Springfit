package com.springfit.membershipservice.dto;

import com.springfit.membershipservice.entity.MembershipStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;

@Schema(description = "Membership response details")
public class MembershipResponse {

    @Schema(description = "Membership ID", example = "1")
    private Long id;

    @Schema(description = "User ID", example = "1")
    private Long userId;

    @Schema(description = "Membership plan ID", example = "2")
    private Long planId;

    @Schema(description = "Name of the membership plan", example = "Gold")
    private String planName;

    @Schema(description = "Membership start date", example = "2026-12-12")
    private LocalDate startDate;

    @Schema(description = "Membership end date", example = "2027-01-12")
    private LocalDate endDate;

    @Schema(description = "Current membership status", example = "ACTIVE")
    private MembershipStatus status;

    public MembershipResponse(
            Long id,
            Long userId,
            Long planId,
            String planName,
            LocalDate startDate,
            LocalDate endDate,
            MembershipStatus status) {

        this.id = id;
        this.userId = userId;
        this.planId = planId;
        this.planName = planName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getPlanId() {
        return planId;
    }

    public String getPlanName() {
        return planName;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public MembershipStatus getStatus() {
        return status;
    }
}