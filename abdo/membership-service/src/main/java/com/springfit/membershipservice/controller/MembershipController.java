package com.springfit.membershipservice.controller;

import com.springfit.membershipservice.dto.MembershipRequest;
import com.springfit.membershipservice.dto.MembershipResponse;
import com.springfit.membershipservice.dto.MemberErrorResponse;
import com.springfit.membershipservice.service.MembershipService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/memberships")
@Tag(name = "Membership", description = "Membership management APIs")
@SecurityRequirement(name = "Bearer Authentication")
public class MembershipController {

    private final MembershipService service;

    public MembershipController(MembershipService service) {
        this.service = service;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('MEMBER', 'ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Subscribe to a membership")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Membership created successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request or inactive plan",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Membership plan not found",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "User already has an active membership",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class)))
    })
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
    @Operation(summary = "Get memberships by user ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Memberships retrieved successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class)))
    })
    public List<MembershipResponse> getMembershipsByUserId(@PathVariable Long userId) {
        return service.getMembershipsByUserId(userId);
    }

    @GetMapping("/user/{userId}/active")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH') or #userId == authentication.principal")
    @Operation(summary = "Check if user has an active membership")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Membership status retrieved successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class)))
    })
    public boolean hasActiveMembership(@PathVariable Long userId) {
        return service.hasActiveMembership(userId);
    }

    @PatchMapping("/{membershipId}/cancel")
    @PreAuthorize("hasAnyRole('MEMBER', 'ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Cancel a membership")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Membership cancelled successfully"),
            @ApiResponse(responseCode = "400", description = "Membership cannot be cancelled in its current status",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Membership not found",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class)))
    })
    public void cancelMembership(@PathVariable Long membershipId, Authentication auth) {
        service.cancelMembership(membershipId, (Long) auth.getPrincipal(), isAdmin(auth));
    }

    @PatchMapping("/{membershipId}/renew")
    @PreAuthorize("hasAnyRole('MEMBER', 'ADMIN')")
    @Operation(summary = "Renew a membership")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Membership renewed successfully"),
            @ApiResponse(responseCode = "400", description = "Membership cannot be renewed in its current status or plan is inactive",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Membership not found",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "User already has another active membership",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = MemberErrorResponse.class)))
    })
    public MembershipResponse renewMembership(@PathVariable Long membershipId, Authentication auth) {
        return service.renewMembership(membershipId, (Long) auth.getPrincipal(), isAdmin(auth));
    }

    private boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}