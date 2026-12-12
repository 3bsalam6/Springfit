package com.springfit.booking_service.controller;

import com.springfit.booking_service.dto.BookingRequest;
import com.springfit.booking_service.dto.BookingResponse;
import com.springfit.booking_service.entity.Booking;
import com.springfit.booking_service.exception.ApiException;
import com.springfit.booking_service.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @AuthenticationPrincipal Long userId,
            Authentication authentication,
            @Valid @RequestBody BookingRequest bookingreq) {
        Booking savedBooking = bookingService.createBooking(
                userId,
                bookingreq.getClassId(),
                extractToken(authentication)
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(savedBooking));
    }

    @GetMapping
    public ResponseEntity<List<BookingResponse>> getBookings(
            @AuthenticationPrincipal Long userId,
            Authentication authentication) {
        List<Booking> bookings = isAdmin(authentication)
                ? bookingService.getAllBookings()
                : bookingService.getUserBookings(userId);
        return ResponseEntity.ok(bookings.stream().map(this::toResponse).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingResponse> getBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal Long userId,
            Authentication authentication) {
        Booking result = bookingService.getBooking(id);
        if (!isAdmin(authentication) && !result.getUserId().equals(userId)) {
            throw new ApiException("You are not allowed to access this booking", HttpStatus.FORBIDDEN);
        }
        return ResponseEntity.ok(toResponse(result));
    }

    @GetMapping("/class/{classId}")
    public ResponseEntity<List<BookingResponse>> getClassBookings(@PathVariable Long classId) {
        List<BookingResponse> result = bookingService.getClassBookings(classId)
                .stream()
                .map(this::toResponse)
                .toList();
        return ResponseEntity.ok(result);
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal Long userId,
            Authentication authentication) {
        Booking cancelledBooking = bookingService.cancelBooking(
                id,
                userId,
                isAdmin(authentication),
                extractToken(authentication)
        );
        return ResponseEntity.ok(toResponse(cancelledBooking));
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }

    private String extractToken(Authentication authentication) {
        return authentication.getCredentials() != null ? authentication.getCredentials().toString() : null;
    }

    private BookingResponse toResponse(Booking booking) {
        BookingResponse response = new BookingResponse();
        response.setId(booking.getId());
        response.setUserId(booking.getUserId());
        response.setClassId(booking.getClassId());
        response.setClassStartsAt(booking.getClassStartsAt());
        response.setStatus(booking.getStatus());
        response.setCreatedAt(booking.getCreatedAt());
        response.setUpdatedAt(booking.getUpdatedAt());
        response.setCancelledAt(booking.getCancelledAt());
        return response;
    }
}
