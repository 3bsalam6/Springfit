package com.gym.class__serv.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Entity
@Table(name="gymc_lasses")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GymClass{
    @Id
    @GeneratedValue(strategy =GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false)
    private String name;

    private String description;
    @Column(nullable =false)
    private Long coachId;
    @Column(nullable =false)
    private LocalDateTime startTime;
    @Column(nullable =false)
    private LocalDateTime endTime;
    @Column(nullable = false)
    private int capacity;
    @Column(nullable =false)
    private BigDecimal price;
    @Enumerated(EnumType.STRING)

    @Builder.Default
    private ClassStatus status =ClassStatus.ACTIVE;}