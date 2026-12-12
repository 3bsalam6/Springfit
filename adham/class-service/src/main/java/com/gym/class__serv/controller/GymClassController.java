package com.gym.class__serv.controller;

import com.gym.class__serv.dto.ClassRequest;
import com.gym.class__serv.dto.ClassResponse;
import com.gym.class__serv.exception.ForbiddenException;
import com.gym.class__serv.service.GymClassService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/classes")
@RequiredArgsConstructor
public class GymClassController {
    private final GymClassService service;
    @PostMapping
    public ResponseEntity<ClassResponse> create(
            @Valid @RequestBody ClassRequest request,
            @RequestHeader("X-User-Id") Long userId,
            @RequestHeader("X-User-Role") String role) {
        requireRole(role, "COACH");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request, userId));}
    @GetMapping
    public List<ClassResponse> getAll() {
        return service.findAll();}
    @GetMapping("/{id}")
    public ClassResponse getOne(@PathVariable Long id) {
        return service.findById(id);}
    @PutMapping("/{id}")
    public ClassResponse update(
            @PathVariable Long id,
            @Valid @RequestBody ClassRequest request,
            @RequestHeader("X-User-Id") Long userId,
            @RequestHeader("X-User-Role") String role) {
        requireRole(role, "COACH", "ADMIN");
        return service.update(id, request, userId, role);}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancel(
            @PathVariable Long id,
            @RequestHeader("X-User-Role") String role) {
        requireRole(role, "ADMIN");
        service.cancel(id);
        return ResponseEntity.noContent().build();}
    private void requireRole(String role, String... allowed) {
        if (!Arrays.asList(allowed).contains(role)) {
            throw new ForbiddenException("Role " + role + "cannot do this");
        }
    }
}