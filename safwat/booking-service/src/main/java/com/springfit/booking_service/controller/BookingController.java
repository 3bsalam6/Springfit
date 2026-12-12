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

    //helper function to transform booking to booking response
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

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(@AuthenticationPrincipal Long userId, @Valid @RequestBody BookingRequest bookingreq){

        //create and save a new booking
        //dummy time, will get it from other microservice
        Booking savedBooking = bookingService.createBooking(userId  , bookingreq.getClassId() , LocalDateTime.now().plusDays(1)); //TODO: WAIT FOR THE CLASS MICROSERVICE TO FINISH TO FETCH THE TIME

        BookingResponse response = toResponse(savedBooking);



        return ResponseEntity.status(HttpStatus.CREATED).body(response);

    }

    @GetMapping
    public ResponseEntity<List<BookingResponse>> getBookings(@AuthenticationPrincipal Long userId, Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        List<Booking> bookings;

        if (isAdmin) {
            bookings = bookingService.getAllBookings();
        } else {
            bookings = bookingService.getUserBookings(userId);
        }

        List<BookingResponse> response = bookings.stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingResponse> getBooking(@PathVariable Long id , @AuthenticationPrincipal Long userId , Authentication authentication){
        Booking result = bookingService.getBooking(id);

        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(authority ->
                authority.getAuthority().equals("ROLE_ADMIN"));


        if (!isAdmin && !result.getUserId().equals(userId)){
            throw new ApiException("you are not allowed to access this booking" , HttpStatus.FORBIDDEN);
        }

        BookingResponse response = toResponse(result);

        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/class/{classId}")
    public ResponseEntity<List<BookingResponse>> getClassBookings(@PathVariable Long classId) {

        List<Booking> bookings = bookingService.getClassBookings(classId);

        List<BookingResponse> result = bookings.stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.status(HttpStatus.OK).body(result);
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(@PathVariable Long id, @AuthenticationPrincipal Long userId, Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));



        Booking cancelledBooking = bookingService.cancelBooking(id, userId , isAdmin);
        BookingResponse result = toResponse(cancelledBooking);

        return ResponseEntity.status(HttpStatus.OK).body(result);
    }


}
