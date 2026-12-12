package com.springfit.membershipservice.dto;

import com.springfit.membershipservice.entity.MembershipStatus;
import java.time.LocalDate;

public class MembershipResponse {

    private Long id;
    private Long userId;
    private Long planId;
    private String planName;
    private LocalDate startDate;
    private LocalDate endDate;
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