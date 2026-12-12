package com.springfit.membershipservice.controller;

import com.springfit.membershipservice.dto.MembershipRequest;
import com.springfit.membershipservice.dto.MembershipResponse;
import com.springfit.membershipservice.service.MembershipService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/memberships")
public class MembershipController {

    private final MembershipService service;

    public MembershipController(MembershipService service) {
        this.service = service;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('MEMBER', 'ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public MembershipResponse subscribe(
            @Valid @RequestBody MembershipRequest request,
            Authentication auth) {
        Long requesterId = (Long) auth.getPrincipal();
        if (!isAdmin(auth) && !request.getUserId().equals(requesterId)) {
            throw new AccessDeniedException("You can only subscribe for yourself");
        }
        return service.subscribe(request);
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal")
    public List<MembershipResponse> getMembershipsByUserId(@PathVariable Long userId) {
        return service.getMembershipsByUserId(userId);
    }

    @GetMapping("/user/{userId}/active")
    @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal")
    public boolean hasActiveMembership(@PathVariable Long userId) {
        return service.hasActiveMembership(userId);
    }

    @PatchMapping("/{membershipId}/cancel")
    @PreAuthorize("hasAnyRole('MEMBER', 'ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancelMembership(@PathVariable Long membershipId, Authentication auth) {
        service.cancelMembership(membershipId, (Long) auth.getPrincipal(), isAdmin(auth));
    }

    @PatchMapping("/{membershipId}/renew")
    @PreAuthorize("hasAnyRole('MEMBER', 'ADMIN')")
    public MembershipResponse renewMembership(@PathVariable Long membershipId, Authentication auth) {
        return service.renewMembership(membershipId, (Long) auth.getPrincipal(), isAdmin(auth));
    }

    private boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
