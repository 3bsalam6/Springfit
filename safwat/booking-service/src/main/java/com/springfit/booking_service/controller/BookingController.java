package com.springfit.booking_service.controller;


import com.fasterxml.jackson.annotation.JsonInclude;
import com.springfit.booking_service.dto.BookingRequest;
import com.springfit.booking_service.dto.BookingResponse;
import com.springfit.booking_service.entity.Booking;
import com.springfit.booking_service.service.BookingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<BookingResponse> createBooking(@RequestBody BookingRequest bookingreq){

        //create and save a new booking
        //dummy user id , will get it from jwt
        Booking savedBooking = bookingService.createBooking(121421L  , bookingreq.getClassId() , LocalDateTime.now().plusDays(1)); //bookingreq.getClassStartsAt()

        BookingResponse response = new BookingResponse();

        response.setId(savedBooking.getId());
        response.setUserId(savedBooking.getUserId());
        response.setClassId(savedBooking.getClassId());
        response.setClassStartsAt(savedBooking.getClassStartsAt());
        response.setStatus(savedBooking.getStatus());
        response.setCreatedAt(savedBooking.getCreatedAt());
        response.setCancelledAt(savedBooking.getCancelledAt());


        return ResponseEntity.status(HttpStatus.CREATED).body(response);//change booking with the saved instance

    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<Booking>> get_users_bookings(@RequestParam Long userId){
        //fetch user's bookings
        List<Booking> bookings = bookingService.getUserBookings(userId);
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(bookings);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Booking> getBooking(@PathVariable Long id){
        Booking result = bookingService.getBooking(id);
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(result);
    }

    @GetMapping("/class/{classId}")
    public ResponseEntity<List<Booking>> getClassBookings(@PathVariable Long classId) {

        List<Booking> bookings = bookingService.getClassBookings(classId);

        return ResponseEntity.ok(bookings);
    }


}
