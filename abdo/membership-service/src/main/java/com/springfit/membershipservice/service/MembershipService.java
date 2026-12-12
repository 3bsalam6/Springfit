package com.springfit.membershipservice.service;

import com.springfit.membershipservice.dto.MembershipRequest;
import com.springfit.membershipservice.dto.MembershipResponse;
import com.springfit.membershipservice.entity.Membership;
import com.springfit.membershipservice.entity.MembershipPlan;
import com.springfit.membershipservice.entity.MembershipStatus;
import com.springfit.membershipservice.exception.DuplicateResourceException;
import com.springfit.membershipservice.exception.ResourceNotFoundException;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;

import java.time.LocalDate;

import com.springfit.membershipservice.repository.MembershipRepository;
import com.springfit.membershipservice.repository.MembershipPlanRepository;

import org.springframework.stereotype.Service;

@Service
public class MembershipService {

    private final MembershipRepository membershipRepository;
    private final MembershipPlanRepository planRepository;

    public MembershipService(
            MembershipRepository membershipRepository,
            MembershipPlanRepository planRepository) {

        this.membershipRepository = membershipRepository;
        this.planRepository = planRepository;
    }

    public MembershipResponse subscribe(MembershipRequest request) {

    
        MembershipPlan plan = planRepository.findById(request.getPlanId())
            .orElseThrow(() ->
                    new ResourceNotFoundException("Membership plan not found"));

        // 2. Check if the plan is active
     if (!plan.isActive()) {
            throw new IllegalArgumentException(
                "Cannot subscribe to an inactive plan");
        }

        // 3. Check if the user already has an active membership
        boolean alreadyHasActiveMembership =
            membershipRepository
                    .existsByUserIdAndStatusAndEndDateGreaterThanEqual(
                            request.getUserId(),
                            MembershipStatus.ACTIVE,
                            LocalDate.now()
                    );

        if (alreadyHasActiveMembership) {
            throw new DuplicateResourceException(
                "User already has an active membership");
        }

        // 4. Create the membership
        LocalDate startDate = LocalDate.now();

        LocalDate endDate = startDate.plusDays(plan.getDurationInDays());

        Membership membership = new Membership();

        membership.setUserId(request.getUserId());
        membership.setPlan(plan);
        membership.setStartDate(startDate);
        membership.setEndDate(endDate);
        membership.setStatus(MembershipStatus.ACTIVE);

         Membership savedMembership = membershipRepository.save(membership);

    
            return new MembershipResponse(
                savedMembership.getId(),
                savedMembership.getUserId(),
                plan.getId(),
                plan.getName(),
                savedMembership.getStartDate(),
                savedMembership.getEndDate(),
                savedMembership.getStatus()
            );
    }

    public List<MembershipResponse> getMembershipsByUserId(Long userId) {

        return membershipRepository.findByUserId(userId)
            .stream()
            .map(membership -> new MembershipResponse(
                    membership.getId(),
                    membership.getUserId(),
                    membership.getPlan().getId(),
                    membership.getPlan().getName(),
                    membership.getStartDate(),
                    membership.getEndDate(),
                    membership.getStatus()
            ))
            .toList();
    }

    public boolean hasActiveMembership(Long userId) {

        return membershipRepository
            .existsByUserIdAndStatusAndEndDateGreaterThanEqual(
                    userId,
                    MembershipStatus.ACTIVE,
                    LocalDate.now()
            );
    }

    public void cancelMembership(Long membershipId, Long requesterId, boolean isAdmin) {

        Membership membership = membershipRepository.findById(membershipId)
            .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Membership not found"));

        if (!isAdmin && !membership.getUserId().equals(requesterId)) {
            throw new AccessDeniedException("You can only cancel your own membership");
        }

        if (membership.getStatus() != MembershipStatus.ACTIVE) {
        throw new IllegalArgumentException(
                "Only active memberships can be cancelled");
        }

        membership.setStatus(MembershipStatus.CANCELLED);

        membershipRepository.save(membership);
    }

    public MembershipResponse renewMembership(Long membershipId, Long requesterId, boolean isAdmin) {

        Membership membership = membershipRepository.findById(membershipId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Membership not found"));

        if (!isAdmin && !membership.getUserId().equals(requesterId)) {
            throw new AccessDeniedException("You can only renew your own membership");
        }

        if (membership.getStatus() == MembershipStatus.CANCELLED) {
            throw new IllegalArgumentException(
                    "Cancelled memberships cannot be renewed");
        }

        MembershipPlan plan = membership.getPlan();

        if (!plan.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot renew using an inactive plan");
        }

        LocalDate today = LocalDate.now();

        // Check for another active membership
        boolean hasAnotherActiveMembership =
                membershipRepository
                        .existsByUserIdAndStatusAndEndDateGreaterThanEqualAndIdNot(
                                membership.getUserId(),
                                MembershipStatus.ACTIVE,
                                today,
                                membershipId
                        );

        if (hasAnotherActiveMembership) {
            throw new DuplicateResourceException(
                    "User already has another active membership");
        }

        // Calculate the renewal dates
        LocalDate newEndDate;

        if (membership.getEndDate().isBefore(today)) {
            membership.setStartDate(today);
            newEndDate = today.plusDays(plan.getDurationInDays());
        } else {
            newEndDate = membership.getEndDate()
                    .plusDays(plan.getDurationInDays());
        }

        membership.setEndDate(newEndDate);
        membership.setStatus(MembershipStatus.ACTIVE);

        Membership updatedMembership = membershipRepository.save(membership);

        return new MembershipResponse(
                updatedMembership.getId(),
                updatedMembership.getUserId(),
                plan.getId(),
                plan.getName(),
                updatedMembership.getStartDate(),
                updatedMembership.getEndDate(),
                updatedMembership.getStatus()
        );
    }


    @Scheduled(cron = "0 0 0 * * *", zone = "Africa/Cairo")
    public void expireMemberships() {

        List<Membership> expiredMemberships =
                membershipRepository.findByStatusAndEndDateBefore(
                        MembershipStatus.ACTIVE,
                        LocalDate.now()
                );

        for (Membership membership : expiredMemberships) {
            membership.setStatus(MembershipStatus.EXPIRED);
        }

        membershipRepository.saveAll(expiredMemberships);
    }
}