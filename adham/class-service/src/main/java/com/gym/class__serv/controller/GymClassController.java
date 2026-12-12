package com.gym.class__serv.controller;

import com.gym.class__serv.dto.ClassRequest;
import com.gym.class__serv.dto.ClassResponse;
import com.gym.class__serv.service.GymClassService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classes")
public class GymClassController {

    private final GymClassService service;

    public GymClassController(GymClassService service) {
        this.service = service;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('COACH', 'ADMIN')")
    public ResponseEntity<ClassResponse> create(
            @Valid @RequestBody ClassRequest request,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request, userId));
    }

    @GetMapping
    public List<ClassResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ClassResponse getOne(@PathVariable Long id) {
        return service.findById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('COACH', 'ADMIN')")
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
    public ResponseEntity<Void> cancel(@PathVariable Long id) {
        service.cancel(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/reserve-spot")
    @PreAuthorize("isAuthenticated()")
    public ClassResponse reserveSpot(@PathVariable Long id) {
        return service.reserveSpot(id);
    }

    @PatchMapping("/{id}/release-spot")
    @PreAuthorize("isAuthenticated()")
    public ClassResponse releaseSpot(@PathVariable Long id) {
        return service.releaseSpot(id);
    }
}
