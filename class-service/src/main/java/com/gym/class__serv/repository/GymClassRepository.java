package com.gym.class__serv.repository;

import com.gym.class__serv.entity.ClassStatus;
import com.gym.class__serv.entity.GymClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
public interface GymClassRepository extends JpaRepository<GymClass, Long> {
    @Query("""
        select count(c) > 0 from GymClass c
        where c.coachId = :coachId
          and c.status = :status
          and c.startTime < :end and c.endTime > :start
          and (:excludeId is null or c.id <> :excludeId)
    """)
    boolean existsOverlap(@Param("coachId") Long coachId,
    @Param("status") ClassStatus status,
    @Param("start") LocalDateTime start,
    @Param("end") LocalDateTime end,
    @Param("excludeId") Long excludeId);
}