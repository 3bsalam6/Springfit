package com.springfit.membershipservice.controller;

import com.springfit.membershipservice.dto.MembershipPlanRequest;
import com.springfit.membershipservice.dto.MembershipPlanResponse;
import com.springfit.membershipservice.entity.MembershipPlan;
import com.springfit.membershipservice.service.MembershipPlanService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/membership-plans")
public class MembershipPlanController {

    private final MembershipPlanService service;

    public MembershipPlanController(MembershipPlanService service) {
        this.service = service;
    }

    @GetMapping
    public List<MembershipPlanResponse> getAllPlans() {
        return service.getAllPlans();
    }

    @GetMapping("/{id}")
    public MembershipPlanResponse getPlanById(
            @PathVariable Long id) {
        return service.getPlanById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MembershipPlanResponse createPlan(
            @Valid @RequestBody MembershipPlanRequest request) {

        MembershipPlan plan = new MembershipPlan();
        plan.setName(request.getName());
        plan.setPrice(request.getPrice());
        plan.setDurationInDays(request.getDurationInDays());

        return service.createPlan(plan);
    }

    @PutMapping("/{id}")
    public MembershipPlanResponse updatePlan(
        @PathVariable Long id,
        @Valid @RequestBody MembershipPlanRequest request) {

        return service.updatePlan(id, request);
    }
    
    @PatchMapping("/{id}/deactivate")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivatePlan(@PathVariable Long id) {
        service.deactivatePlan(id);
    }
}