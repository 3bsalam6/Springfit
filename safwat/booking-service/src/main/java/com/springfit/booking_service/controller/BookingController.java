package com.springfit.booking_service.controller;


import com.fasterxml.jackson.annotation.JsonInclude;
import com.springfit.booking_service.dto.BookingRequest;
import com.springfit.booking_service.dto.BookingResponse;
import com.springfit.booking_service.entity.Booking;
import com.springfit.booking_service.exception.ApiException;
import com.springfit.booking_service.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;


import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(@AuthenticationPrincipal Long userId, @Valid @RequestBody BookingRequest bookingreq){

        //create and save a new booking
        //dummy user id , will get it from jwt
        Booking savedBooking = bookingService.createBooking(userId  , bookingreq.getClassId() , LocalDateTime.now().plusDays(1)); //bookingreq.getClassStartsAt()

        BookingResponse response = new BookingResponse();

        response.setId(savedBooking.getId());
        response.setUserId(savedBooking.getUserId());
        response.setClassId(savedBooking.getClassId());
        response.setClassStartsAt(savedBooking.getClassStartsAt());
        response.setStatus(savedBooking.getStatus());
        response.setCreatedAt(savedBooking.getCreatedAt());
        response.setCancelledAt(savedBooking.getCancelledAt());


        return ResponseEntity.status(HttpStatus.CREATED).body(response);

    }

    @GetMapping
    public ResponseEntity<List<Booking>> getBookings(
            @AuthenticationPrincipal Long userId,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        List<Booking> bookings;

        if (isAdmin) {
            bookings = bookingService.getAllBookings();
        } else {
            bookings = bookingService.getUserBookings(userId);
        }

        return ResponseEntity.ok(bookings);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Booking> getBooking(@PathVariable Long id , @AuthenticationPrincipal Long userId , Authentication authentication){
        Booking result = bookingService.getBooking(id);

        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(authority ->
                authority.getAuthority().equals("ROLE_ADMIN"));


        if (!isAdmin && !result.getUserId().equals(userId)){
            throw new ApiException("you are not allowed to access this booking" , HttpStatus.FORBIDDEN);
        }

        return ResponseEntity.status(HttpStatus.OK).body(result);
    }

    @GetMapping("/class/{classId}")
    public ResponseEntity<List<Booking>> getClassBookings(@PathVariable Long classId) {

        List<Booking> bookings = bookingService.getClassBookings(classId);

        return ResponseEntity.ok(bookings);
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Booking> cancelBooking(@PathVariable Long id, @AuthenticationPrincipal Long userId, Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));



        Booking cancelledBooking = bookingService.cancelBooking(id, userId , isAdmin);

        return ResponseEntity.ok(cancelledBooking);
    }


}
