package com.springfit.membershipservice.controller;

import com.springfit.membershipservice.dto.MembershipPlanRequest;
import com.springfit.membershipservice.dto.MembershipPlanResponse;
import com.springfit.membershipservice.dto.MemberErrorResponse;
import com.springfit.membershipservice.entity.MembershipPlan;
import com.springfit.membershipservice.service.MembershipPlanService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/membership-plans")
@Tag(name = "Membership Plans", description = "Membership plan management APIs")
public class MembershipPlanController {

    private final MembershipPlanService service;

    public MembershipPlanController(MembershipPlanService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Get all membership plans")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Plans retrieved successfully"),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            )
    })
    public List<MembershipPlanResponse> getAllPlans() {
        return service.getAllPlans();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get membership plan by ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Plan retrieved successfully"),
            @ApiResponse(
                    responseCode = "404",
                    description = "Plan not found",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            )
    })
    public MembershipPlanResponse getPlanById(@PathVariable Long id) {
        return service.getPlanById(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a membership plan")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Plan created successfully"),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid request",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "Access denied",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Membership plan name already exists",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            )
    })
    public MembershipPlanResponse createPlan(@Valid @RequestBody MembershipPlanRequest request) {
        MembershipPlan plan = new MembershipPlan();
        plan.setName(request.getName());
        plan.setPrice(request.getPrice());
        plan.setDurationInDays(request.getDurationInDays());
        return service.createPlan(plan);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Update a membership plan")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Plan updated successfully"),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid request",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "Access denied",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Plan not found",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Membership plan name already exists",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            )
    })
    public MembershipPlanResponse updatePlan(
            @PathVariable Long id,
            @Valid @RequestBody MembershipPlanRequest request) {
        return service.updatePlan(id, request);
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Deactivate a membership plan")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Plan deactivated successfully"),
            @ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "Access denied",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Plan not found",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = MemberErrorResponse.class)
                    )
            )
    })
    public void deactivatePlan(@PathVariable Long id) {
        service.deactivatePlan(id);
    }
}