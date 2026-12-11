package com.springfit.booking_service.repository;

import com.springfit.booking_service.entity.Booking;
import com.springfit.booking_service.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking , Long> {

    List<Booking> findByUserId(Long userId);

    List<Booking> findByClassId(Long ClassId);

    List<Booking> findByUserIdAndStatus(Long userId, BookingStatus status);

    List<Booking> findByClassIdAndStatus(Long classId, BookingStatus status);

    boolean existsByUserIdAndClassIdAndStatus(Long userId, Long classId, BookingStatus status); //just to make sure no duplicate bookings are made with different id's

    List<Booking> findByUserIdAndClassId(Long userId, Long classId);
}
