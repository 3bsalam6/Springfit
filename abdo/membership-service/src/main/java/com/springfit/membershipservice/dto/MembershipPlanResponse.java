package com.springfit.membershipservice.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "Membership plan response details")
public class MembershipPlanResponse {

    @Schema(description = "Membership plan ID", example = "1")
    private Long id;

    @Schema(description = "Membership plan name", example = "Gold")
    private String name;

    @Schema(description = "Membership plan price", example = "500.00")
    private BigDecimal price;

    @Schema(description = "Plan duration in days", example = "30")
    private Integer durationInDays;

    @Schema(description = "Indicates whether the plan is active", example = "true")
    private boolean active;

    public MembershipPlanResponse(
            Long id,
            String name,
            BigDecimal price,
            Integer durationInDays,
            boolean active) {

        this.id = id;
        this.name = name;
        this.price = price;
        this.durationInDays = durationInDays;
        this.active = active;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public Integer getDurationInDays() {
        return durationInDays;
    }

    public boolean isActive() {
        return active;
    }
}