package com.springfit.membershipservice.dto;

import java.math.BigDecimal;

public class MembershipPlanResponse {

    private Long id;
    private String name;
    private BigDecimal price;
    private Integer durationInDays;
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