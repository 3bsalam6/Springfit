package com.springfit.membershipservice.repository;

import com.springfit.membershipservice.entity.MembershipPlan;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MembershipPlanRepository
        extends JpaRepository<MembershipPlan, Long> {
            
            boolean existsByName(String name);

            boolean existsByNameAndIdNot(String name, Long id);
}

