package com.springfit.membershipservice.service;

import com.springfit.membershipservice.exception.ResourceNotFoundException;
import com.springfit.membershipservice.exception.DuplicateResourceException;
import com.springfit.membershipservice.dto.MembershipPlanRequest;
import com.springfit.membershipservice.dto.MembershipPlanResponse;
import com.springfit.membershipservice.entity.MembershipPlan;
import com.springfit.membershipservice.repository.MembershipPlanRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MembershipPlanService {

    private final MembershipPlanRepository repository;

    public MembershipPlanService(MembershipPlanRepository repository) {
        this.repository = repository;
    }

    public List<MembershipPlanResponse> getAllPlans() {
        return repository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public MembershipPlanResponse getPlanById(Long id) {
        MembershipPlan plan = repository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Membership plan not found"));
        return convertToResponse(plan);
    }

    public MembershipPlanResponse createPlan(MembershipPlan plan) {

        if (repository.existsByName(plan.getName())) {
        throw new DuplicateResourceException(
            "A membership plan with this name already exists");
        }

        MembershipPlan savedPlan = repository.save(plan);

        return convertToResponse(savedPlan);
    }

    public MembershipPlanResponse updatePlan(
        Long id, MembershipPlanRequest request) {

        MembershipPlan plan = repository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException("Membership plan not found"));

        if (repository.existsByNameAndIdNot(request.getName(), id)) {
            throw new DuplicateResourceException(
            "A membership plan with this name already exists");
        }
        plan.setName(request.getName());
        plan.setPrice(request.getPrice());
        plan.setDurationInDays(request.getDurationInDays());

        MembershipPlan updatedPlan = repository.save(plan);

        return convertToResponse(updatedPlan);
    }

   public void deactivatePlan(Long id) {
        MembershipPlan plan = repository.findById(id)
            .orElseThrow(() ->
                    new ResourceNotFoundException("Membership plan not found"));

        plan.setActive(false);

        repository.save(plan);
    }
    private MembershipPlanResponse convertToResponse(
            MembershipPlan plan) {

        return new MembershipPlanResponse(
                plan.getId(),
                plan.getName(),
                plan.getPrice(),
                plan.getDurationInDays(),
                plan.isActive()
        );
    }
}