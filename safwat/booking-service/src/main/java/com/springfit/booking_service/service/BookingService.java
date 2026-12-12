package com.springfit.booking_service.service;

import com.springfit.booking_service.client.ClassServiceClient;
import com.springfit.booking_service.client.MembershipServiceClient;
import com.springfit.booking_service.entity.Booking;
import com.springfit.booking_service.entity.BookingStatus;
import com.springfit.booking_service.exception.ApiException;
import com.springfit.booking_service.repository.BookingRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final MembershipServiceClient membershipServiceClient;
    private final ClassServiceClient classServiceClient;

    public BookingService(
            BookingRepository bookingRepository,
            MembershipServiceClient membershipServiceClient,
            ClassServiceClient classServiceClient) {
        this.bookingRepository = bookingRepository;
        this.membershipServiceClient = membershipServiceClient;
        this.classServiceClient = classServiceClient;
    }

    @Transactional
    public Booking createBooking(Long userId, Long classId, String bearerToken) {
        boolean alreadyBooked = bookingRepository.existsByUserIdAndClassIdAndStatus(
                userId, classId, BookingStatus.CONFIRMED);
        if (alreadyBooked) {
            throw new ApiException("You already have a booking for this class", HttpStatus.CONFLICT);
        }

        if (!membershipServiceClient.hasActiveMembership(userId, bearerToken)) {
            throw new ApiException("An active membership is required to book a class", HttpStatus.FORBIDDEN);
        }

        ClassServiceClient.ClassInfo classInfo = classServiceClient.getClassById(classId);
        if (!"ACTIVE".equalsIgnoreCase(classInfo.status())) {
            throw new ApiException("Class is not active", HttpStatus.CONFLICT);
        }
        if (classInfo.startTime() == null || !classInfo.startTime().isAfter(LocalDateTime.now())) {
            throw new ApiException("Cannot book a class that has already started.", HttpStatus.BAD_REQUEST);
        }

        classServiceClient.reserveSpot(classId, bearerToken);

        try {
            Booking booking = new Booking();
            booking.setUserId(userId);
            booking.setClassId(classId);
            booking.setClassStartsAt(classInfo.startTime());
            booking.setStatus(BookingStatus.CONFIRMED);
            return bookingRepository.save(booking);
        } catch (RuntimeException ex) {
            try {
                classServiceClient.releaseSpot(classId, bearerToken);
            } catch (RuntimeException ignored) {
                // Best-effort compensation if saving the booking fails after reserving a spot.
            }
            throw ex;
        }
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking getBooking(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));
    }

    public List<Booking> getClassBookings(Long classId) {
        return bookingRepository.findByClassId(classId);
    }

    @Transactional
    public Booking cancelBooking(Long bookingId, Long userId, boolean isAdmin, String bearerToken) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));

        if (!isAdmin && !booking.getUserId().equals(userId)) {
            throw new ApiException("You are not allowed to cancel this booking", HttpStatus.FORBIDDEN);
        }
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new ApiException("Only confirmed bookings can be cancelled", HttpStatus.CONFLICT);
        }
        if (!booking.getClassStartsAt().isAfter(LocalDateTime.now())) {
            throw new ApiException("Cannot cancel a booking after the class has started", HttpStatus.BAD_REQUEST);
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelledAt(LocalDateTime.now());
        Booking saved = bookingRepository.save(booking);

        classServiceClient.releaseSpot(booking.getClassId(), bearerToken);
        return saved;
    }
}
