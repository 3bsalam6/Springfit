package com.springfit.booking_service.controller;

import com.springfit.booking_service.dto.BookingRequest;
import com.springfit.booking_service.dto.BookingResponse;
import com.springfit.booking_service.entity.Booking;
import com.springfit.booking_service.exception.ApiException;
import com.springfit.booking_service.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@Tag(name = "Bookings", description = "Booking management APIs")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }

    private boolean isAdminOrCoach(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority())
                        || "ROLE_COACH".equals(authority.getAuthority()));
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

    @PostMapping
    @Operation(summary = "Create a new booking")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Booking created successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "403", description = "Access denied"),
            @ApiResponse(responseCode = "404", description = "Class not found"),
            @ApiResponse(responseCode = "409", description = "Booking conflict"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<BookingResponse> createBooking(
            @AuthenticationPrincipal Long userId,
            Authentication authentication,
            @Valid @RequestBody BookingRequest bookingreq) {

        Long targetUserId = userId;
        if (bookingreq.getUserId() != null && !bookingreq.getUserId().equals(userId)) {
            if (!isAdminOrCoach(authentication)) {
                throw new ApiException("You can only create bookings for yourself", HttpStatus.FORBIDDEN);
            }
            targetUserId = bookingreq.getUserId();
        } else if (isAdminOrCoach(authentication) && bookingreq.getUserId() == null) {
            throw new ApiException("userId is required when booking on behalf of a member", HttpStatus.BAD_REQUEST);
        }

        Booking savedBooking = bookingService.createBooking(targetUserId, bookingreq.getClassId(), extractToken(authentication));

        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(savedBooking));
    }

    @GetMapping
    @Operation(summary = "Get bookings for the current user or all bookings for admin")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Bookings retrieved successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<List<BookingResponse>> getBookings(
            @AuthenticationPrincipal Long userId,
            Authentication authentication) {

        List<Booking> bookings;
        if (isAdmin(authentication)) {
            bookings = bookingService.getAllBookings();
        } else {
            bookings = bookingService.getUserBookings(userId);
        }

        return ResponseEntity.ok(bookings.stream().map(this::toResponse).toList());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a booking by ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Booking retrieved successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "403", description = "Access denied"),
            @ApiResponse(responseCode = "404", description = "Booking not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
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
    @Operation(summary = "Get all bookings for a specific class")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Class bookings retrieved successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "404", description = "Class not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<List<BookingResponse>> getClassBookings(@PathVariable Long classId) {

        List<BookingResponse> result = bookingService.getClassBookings(classId)
                .stream()
                .map(this::toResponse)
                .toList();
        return ResponseEntity.ok(result);
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Cancel a booking")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Booking cancelled successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "403", description = "Access denied"),
            @ApiResponse(responseCode = "404", description = "Booking not found"),
            @ApiResponse(responseCode = "409", description = "Booking cannot be cancelled"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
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
}