package com.gym.class__serv.controller;

import com.gym.class__serv.dto.ClassRequest;
import com.gym.class__serv.dto.ClassResponse;
import com.gym.class__serv.service.GymClassService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classes")
@Tag(name = "Gym Classes", description = "Gym class management APIs")
public class GymClassController {

    private final GymClassService service;

    public GymClassController(GymClassService service) {
        this.service = service;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('COACH', 'ADMIN')")
    @Operation(summary = "Create a new gym class")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Class created successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "403", description = "Access denied"),
            @ApiResponse(responseCode = "409", description = "Class conflict"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<ClassResponse> create(
            @Valid @RequestBody ClassRequest request,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request, userId));
    }

    @GetMapping
    @Operation(summary = "Get all gym classes")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Classes retrieved successfully"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public List<ClassResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get gym class by ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Class retrieved successfully"),
            @ApiResponse(responseCode = "404", description = "Class not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ClassResponse getOne(@PathVariable Long id) {
        return service.findById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('COACH', 'ADMIN')")
    @Operation(summary = "Update a gym class")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Class updated successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "403", description = "Access denied"),
            @ApiResponse(responseCode = "404", description = "Class not found"),
            @ApiResponse(responseCode = "409", description = "Class conflict"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ClassResponse update(
            @PathVariable Long id,
            @Valid @RequestBody ClassRequest request,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        return service.update(id, request, userId, isAdmin ? "ADMIN" : "COACH");
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cancel a gym class")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Class cancelled successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "403", description = "Access denied"),
            @ApiResponse(responseCode = "404", description = "Class not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Void> cancel(@PathVariable Long id) {
        service.cancel(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/reserve-spot")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Reserve a spot in a gym class")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Spot reserved successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "404", description = "Class not found"),
            @ApiResponse(responseCode = "409", description = "No available spots"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ClassResponse reserveSpot(@PathVariable Long id) {
        return service.reserveSpot(id);
    }

    @PatchMapping("/{id}/release-spot")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Release a reserved spot")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Spot released successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "404", description = "Class not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ClassResponse releaseSpot(@PathVariable Long id) {
        return service.releaseSpot(id);
    }
}