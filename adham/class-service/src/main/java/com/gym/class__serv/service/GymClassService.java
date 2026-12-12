package com.gym.class__serv.service;

import com.gym.class__serv.dto.ClassRequest;
import com.gym.class__serv.dto.ClassResponse;
import com.gym.class__serv.entity.ClassStatus;
import com.gym.class__serv.entity.GymClass;
import com.gym.class__serv.exception.BusinessException;
import com.gym.class__serv.exception.ForbiddenException;
import com.gym.class__serv.exception.ResourceNotFoundException;
import com.gym.class__serv.repository.GymClassRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GymClassService {
    private final GymClassRepository repository;
    public ClassResponse create(ClassRequest request, Long coachId) {
        validate(request, coachId, null);
        GymClass gymClass = GymClass.builder()
                .name(request.name())
                .description(request.description())
                .coachId(coachId)
                .startTime(request.startTime())
                .endTime(request.endTime())
                .capacity(request.capacity())
                .price(request.price())
                .status(ClassStatus.ACTIVE)
                .build();
        return toResponse(repository.save(gymClass));}
    public List<ClassResponse> findAll() {
        return repository.findAll().stream().map(this::toResponse).toList();}
    public ClassResponse findById(Long id) {
        return toResponse(getOrThrow(id));}
    public ClassResponse update(Long id, ClassRequest request, Long userId, String role) {
        GymClass gymClass = getOrThrow(id);
        if (!role.equals("ADMIN") && !gymClass.getCoachId().equals(userId)) {
            throw new ForbiddenException("You can edit classes");}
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

    private void validate(ClassRequest request, Long coachId, Long excludeId) {
        if (!request.endTime().isAfter(request.startTime())) {
            throw new BusinessException("endTime should after startTime");
        }
        boolean overlap = repository.existsOverlap(
                coachId, ClassStatus.ACTIVE, request.startTime(), request.endTime(), excludeId);
        if (overlap) {
            throw new BusinessException("Coach has class in time");
        }
    }

    private GymClass getOrThrow(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Class " + id + " not found"));
    }

    private ClassResponse toResponse(GymClass c) {
        return new ClassResponse(c.getId(), c.getName(), c.getDescription(), c.getCoachId(),
                c.getStartTime(), c.getEndTime(), c.getCapacity(), c.getPrice(), c.getStatus());
    }
}