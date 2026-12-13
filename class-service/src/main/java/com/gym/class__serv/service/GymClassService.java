package com.gym.class__serv.service;

import com.gym.class__serv.dto.ClassRequest;
import com.gym.class__serv.dto.ClassResponse;
import com.gym.class__serv.entity.ClassStatus;
import com.gym.class__serv.entity.GymClass;
import com.gym.class__serv.exception.BusinessException;
import com.gym.class__serv.exception.ForbiddenException;
import com.gym.class__serv.exception.ResourceNotFoundException;
import com.gym.class__serv.repository.GymClassRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class GymClassService {

    private final GymClassRepository repository;

    public GymClassService(GymClassRepository repository) {
        this.repository = repository;
    }

    public ClassResponse create(ClassRequest request, Long coachId) {
        validate(request, coachId, null);
        GymClass gymClass = new GymClass();
        gymClass.setName(request.name());
        gymClass.setDescription(request.description());
        gymClass.setCoachId(coachId);
        gymClass.setStartTime(request.startTime());
        gymClass.setEndTime(request.endTime());
        gymClass.setCapacity(request.capacity());
        gymClass.setBookedCount(0);
        gymClass.setPrice(request.price());
        gymClass.setStatus(ClassStatus.ACTIVE);
        return toResponse(repository.save(gymClass));
    }

    public List<ClassResponse> findAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public ClassResponse findById(Long id) {
        return toResponse(getOrThrow(id));
    }

    public ClassResponse update(Long id, ClassRequest request, Long userId, String role) {
        GymClass gymClass = getOrThrow(id);
        if (!"ADMIN".equals(role) && !gymClass.getCoachId().equals(userId)) {
            throw new ForbiddenException("You can only edit your own classes");
        }
        if (request.capacity() < gymClass.getBookedCount()) {
            throw new BusinessException("Capacity cannot be less than bookedCount");
        }
        validate(request, gymClass.getCoachId(), id);
        gymClass.setName(request.name());
        gymClass.setDescription(request.description());
        gymClass.setStartTime(request.startTime());
        gymClass.setEndTime(request.endTime());
        gymClass.setCapacity(request.capacity());
        gymClass.setPrice(request.price());
        return toResponse(repository.save(gymClass));
    }

    public void cancel(Long id) {
        GymClass gymClass = getOrThrow(id);
        gymClass.setStatus(ClassStatus.CANCELLED);
        repository.save(gymClass);
    }

    @Transactional
    public ClassResponse reserveSpot(Long id) {
        GymClass gymClass = getOrThrow(id);
        if (gymClass.getStatus() != ClassStatus.ACTIVE) {
            throw new BusinessException("Class is not active");
        }
        if (!gymClass.getStartTime().isAfter(LocalDateTime.now())) {
            throw new BusinessException("Class has already started");
        }
        if (gymClass.getBookedCount() >= gymClass.getCapacity()) {
            throw new BusinessException("Class is full");
        }
        gymClass.setBookedCount(gymClass.getBookedCount() + 1);
        return toResponse(repository.save(gymClass));
    }

    @Transactional
    public ClassResponse releaseSpot(Long id) {
        GymClass gymClass = getOrThrow(id);
        if (gymClass.getBookedCount() > 0) {
            gymClass.setBookedCount(gymClass.getBookedCount() - 1);
            gymClass = repository.save(gymClass);
        }
        return toResponse(gymClass);
    }

    private void validate(ClassRequest request, Long coachId, Long excludeId) {
        if (!request.endTime().isAfter(request.startTime())) {
            throw new BusinessException("endTime should be after startTime");
        }
        boolean overlap = repository.existsOverlap(
                coachId, ClassStatus.ACTIVE, request.startTime(), request.endTime(), excludeId);
        if (overlap) {
            throw new BusinessException("Coach already has a class in this time slot");
        }
    }

    private GymClass getOrThrow(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Class " + id + " not found"));
    }

    private ClassResponse toResponse(GymClass c) {
        return new ClassResponse(
                c.getId(),
                c.getName(),
                c.getDescription(),
                c.getCoachId(),
                c.getStartTime(),
                c.getEndTime(),
                c.getCapacity(),
                c.getBookedCount(),
                c.getPrice(),
                c.getStatus()
        );
    }
}
