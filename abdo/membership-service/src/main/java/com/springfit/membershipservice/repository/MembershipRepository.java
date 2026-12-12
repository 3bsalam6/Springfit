package com.springfit.membershipservice.repository;

import com.springfit.membershipservice.entity.Membership;
import com.springfit.membershipservice.entity.MembershipStatus;
import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MembershipRepository
        extends JpaRepository<Membership, Long> {

    List<Membership> findByUserId(Long userId);

    boolean existsByUserIdAndStatus(
            Long userId,
            MembershipStatus status
    );

    boolean existsByUserIdAndStatusAndEndDateGreaterThanEqual(
        Long userId,
        MembershipStatus status,
        LocalDate date
    );

    boolean existsByUserIdAndStatusAndEndDateGreaterThanEqualAndIdNot(
        Long userId,
        MembershipStatus status,
        LocalDate date,
        Long membershipId
    );

    List<Membership> findByStatusAndEndDateBefore(
        MembershipStatus status,
        LocalDate date
    );
}