package com.springfit.membershipservice.controller;

import com.springfit.membershipservice.dto.MembershipRequest;
import com.springfit.membershipservice.dto.MembershipResponse;
import com.springfit.membershipservice.service.MembershipService;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/memberships")
public class MembershipController {

    private final MembershipService service;

    public MembershipController(MembershipService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MembershipResponse subscribe(
            @Valid @RequestBody MembershipRequest request) {

        return service.subscribe(request);
    }

    @GetMapping("/user/{userId}")
    public List<MembershipResponse> getMembershipsByUserId(
        @PathVariable Long userId) {

        return service.getMembershipsByUserId(userId);
    }

    @GetMapping("/user/{userId}/active")
    public boolean hasActiveMembership(@PathVariable Long userId) {

        return service.hasActiveMembership(userId);
    }

    @PatchMapping("/{membershipId}/cancel")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancelMembership(@PathVariable Long membershipId) {

        service.cancelMembership(membershipId);
    }

    @PatchMapping("/{membershipId}/renew")
    public MembershipResponse renewMembership(
        @PathVariable Long membershipId) {

        return service.renewMembership(membershipId);
    }
}