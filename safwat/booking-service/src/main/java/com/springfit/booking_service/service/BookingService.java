package com.springfit.booking_service.service;


import com.springfit.booking_service.dto.BookingResponse;
import com.springfit.booking_service.entity.Booking;
import com.springfit.booking_service.entity.BookingStatus;
import com.springfit.booking_service.exception.ApiException;
import com.springfit.booking_service.repository.BookingRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;

    public BookingService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @Transactional
    public Booking createBooking(Long userId , Long classId , LocalDateTime classStartsAt){
        if (!classStartsAt.isAfter(LocalDateTime.now())) {
            throw new ApiException("Cannot book a class that has already started.", HttpStatus.BAD_REQUEST);
        }

        boolean alreadyBooked = bookingRepository.existsByUserIdAndClassIdAndStatus(userId, classId, BookingStatus.CONFIRMED);


        if(alreadyBooked){
            throw new ApiException("you already have a booking for this class" , HttpStatus.CONFLICT);
        }

        Booking booking = new Booking();

        booking.setUserId(userId);
        booking.setClassId(classId);
        booking.setClassStartsAt(classStartsAt);
        booking.setStatus(BookingStatus.CONFIRMED);

        Booking savedbooking = bookingRepository.save(booking);

        return savedbooking; // return booking object instead of booking response cuz HELL IM NOT WRITING ALLAT


    }

    public List<Booking> getUserBookings(Long userId){

        return bookingRepository.findByUserId(userId);

    }


    public Booking getBooking(Long id){


        return bookingRepository.findById(id).orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));
    }

    public List<Booking> getClassBookings(Long classID){


        return bookingRepository.findByClassId(classID);
    }



    @Transactional
    public Booking cancelBooking(Long bookingId, Long userId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new ApiException("Booking not found", HttpStatus.NOT_FOUND));

        // a user can only cancel their own booking , or any admin
        boolean isAdmin = SecurityContextHolder.getContext()
                .getAuthentication()
                .getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        if (!isAdmin && !booking.getUserId().equals(userId)) {
            throw new ApiException(
                    "You are not allowed to cancel this booking",
                    HttpStatus.FORBIDDEN
            );
        }

        // Only confirmed bookings can be cancelled
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new ApiException(
                    "Only confirmed bookings can be cancelled",
                    HttpStatus.CONFLICT
            );
        }

        // Cannot cancel after the class has started
        if (!booking.getClassStartsAt().isAfter(LocalDateTime.now())) {
            throw new ApiException(
                    "Cannot cancel a booking after the class has started",
                    HttpStatus.BAD_REQUEST
            );
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelledAt(LocalDateTime.now());

        return bookingRepository.save(booking);
    }

}
