# OCL Constraints & Code Enforcement Mapping

This document defines formal Object Constraint Language (OCL) invariants, preconditions, and postconditions derived from the SpringFit class model, together with the exact files and mechanisms enforcing each constraint in code.

---

## Summary Table

| ID | Context / Operation | Type | Constraint Name | Enforced In |
|---|---|---|---|---|
| `OCL-01` | `GymClass` | `inv` | `validTimeRange` | `class-service`: `GymClassService.validate()` + `ClassRequest` (`@Future`) |
| `OCL-02` | `GymClass` | `inv` | `validCapacityAndBookedCount` | `class-service`: `ClassRequest` (`@Positive`) + `GymClassService.update()`, `reserveSpot()`, `releaseSpot()` |
| `OCL-03` | `MembershipPlan` | `inv` | `validPriceAndDuration` | `membership-service`: `MembershipPlanRequest` (`@DecimalMin`, `@Min`) + SQL Server unique constraint on `name` |
| `OCL-04` | `Membership` | `inv` | `validDateRange` | `membership-service`: `MembershipService.subscribe()`, `renewMembership()` |
| `OCL-05` | `MembershipService::subscribe` | `pre` / `post` | `activePlanAndNoDuplicateActive` | `membership-service`: `MembershipService.subscribe()` |
| `OCL-06` | `GymClassService::reserveSpot` | `pre` / `post` | `reserveSpotPreAndPost` | `class-service`: `GymClassService.reserveSpot()` |
| `OCL-07` | `BookingService::createBooking` | `pre` / `post` | `createBookingRules` | `booking-service`: `BookingService.createBooking()` + `Booking.@PrePersist` |
| `OCL-08` | `BookingService::cancelBooking` | `pre` / `post` | `cancelBeforeStartAndRelease` | `booking-service`: `BookingService.cancelBooking()` |
| `OCL-09` | `UserService::deleteUser` | `pre` | `protectSelfAndLastActiveAdmin` | `user-service`: `UserService.deleteUser()` |

---

## Detailed OCL Specifications

### OCL-01 — GymClass Time Range Invariant
```ocl
context GymClass
inv validTimeRange:
    self.endTime > self.startTime
```
- **Where enforced:** `class-service/src/main/java/com/gym/class__serv/service/GymClassService.java` -> `validate(ClassRequest, Long, Long)` checks `!request.endTime().isAfter(request.startTime())` and throws `BusinessException("endTime should be after startTime")` (`409 Conflict`). In addition, `ClassRequest.startTime` is annotated with `@NotNull` and `@Future`.

### OCL-02 — GymClass Capacity & Booked Count Invariant
```ocl
context GymClass
inv validCapacityAndBookedCount:
    self.capacity > 0 and self.bookedCount >= 0 and self.bookedCount <= self.capacity
```
- **Where enforced:**
  - `ClassRequest.capacity` has `@Positive(message = "capacity > 0")` (`@Valid` validation -> `400 Bad Request`).
  - `GymClassService.update(...)` rejects `request.capacity() < gymClass.getBookedCount()` (`BusinessException`, `409 Conflict`).
  - `GymClassService.reserveSpot(...)` rejects `gymClass.getBookedCount() >= gymClass.getCapacity()`.
  - `GymClassService.releaseSpot(...)` decrements only when `gymClass.getBookedCount() > 0`.

### OCL-03 — MembershipPlan Price, Duration & Name Uniqueness Invariant
```ocl
context MembershipPlan
inv validPriceAndDuration:
    self.price > 0 and self.durationInDays >= 1
inv uniquePlanName:
    MembershipPlan.allInstances()->isUnique(p | p.name)
```
- **Where enforced:**
  - `MembershipPlanRequest` enforces `@DecimalMin(value = "0.0", inclusive = false)` on `price` and `@Min(1)` on `durationInDays`.
  - `MembershipPlan` entity defines `@Column(nullable = false, unique = true)` on `name`, backed by service checks in `MembershipPlanService.createPlan()` and `updatePlan()` (`DuplicateResourceException`, `409 Conflict`).

### OCL-04 — Membership Date Range Invariant
```ocl
context Membership
inv validDateRange:
    self.endDate >= self.startDate
```
- **Where enforced:** `MembershipService.subscribe()` and `MembershipService.renewMembership()` compute `endDate = startDate.plusDays(plan.getDurationInDays())` using a plan whose `durationInDays >= 1`, guaranteeing `endDate > startDate`.

### OCL-05 — Subscribe Pre & Post Conditions
```ocl
context MembershipService::subscribe(request : MembershipRequest) : MembershipResponse
pre planMustBeActive:
    plan.active = true
pre noExistingActiveMembership:
    not Membership.allInstances()->exists(m |
        m.userId = request.userId and
        m.status = MembershipStatus::ACTIVE and
        m.endDate >= Date::today)
post membershipActivated:
    result.status = MembershipStatus::ACTIVE and
    result.startDate = Date::today and
    result.endDate = result.startDate + plan.durationInDays
```
- **Where enforced:** `membership-service/src/main/java/com/springfit/membershipservice/service/MembershipService.java` -> `subscribe(MembershipRequest)`.

### OCL-06 — Reserve Spot Pre & Post Conditions
```ocl
context GymClassService::reserveSpot(id : Long) : ClassResponse
pre classIsActive:
    gymClass.status = ClassStatus::ACTIVE
pre classNotStarted:
    gymClass.startTime > DateTime::now
pre spotsAvailable:
    gymClass.bookedCount < gymClass.capacity
post spotIncremented:
    gymClass.bookedCount = gymClass.bookedCount@pre + 1
```
- **Where enforced:** `class-service/src/main/java/com/gym/class__serv/service/GymClassService.java` -> `@Transactional reserveSpot(Long id)`.

### OCL-07 — Create Booking Pre & Post Conditions
```ocl
context BookingService::createBooking(userId : Long, classId : Long, bearerToken : String) : Booking
pre noDuplicateConfirmedBooking:
    not Booking.allInstances()->exists(b |
        b.userId = userId and b.classId = classId and b.status = BookingStatus::CONFIRMED)
pre memberHasActiveMembership:
    membershipServiceClient.hasActiveMembership(userId, bearerToken) = true
pre classActiveAndUpcoming:
    classInfo.status = 'ACTIVE' and classInfo.startTime > DateTime::now
post bookingConfirmed:
    result.userId = userId and
    result.classId = classId and
    result.status = BookingStatus::CONFIRMED
```
- **Where enforced:** `booking-service/src/main/java/com/springfit/booking_service/service/BookingService.java` -> `@Transactional createBooking(...)` (with compensating `classServiceClient.releaseSpot()` if persistence fails) and `Booking.@PrePersist`.

### OCL-08 — Cancel Booking Pre & Post Conditions
```ocl
context BookingService::cancelBooking(bookingId : Long, userId : Long, isAdmin : Boolean, bearerToken : String) : Booking
pre authorizedCaller:
    isAdmin or booking.userId = userId
pre bookingMustBeConfirmed:
    booking.status = BookingStatus::CONFIRMED
pre beforeClassStarts:
    booking.classStartsAt > DateTime::now
post bookingCancelled:
    result.status = BookingStatus::CANCELLED and
    result.cancelledAt <> null
```
- **Where enforced:** `booking-service/src/main/java/com/springfit/booking_service/service/BookingService.java` -> `@Transactional cancelBooking(...)`, followed by `classServiceClient.releaseSpot(booking.getClassId(), bearerToken)`.

### OCL-09 — Delete User Preconditions
```ocl
context UserService::deleteUser(id : Long, adminEmail : String)
pre cannotDeleteOwnAccount:
    target.id <> admin.id
pre cannotDeleteLastActiveAdmin:
    not (target.role = Role::ADMIN and target.active and
         User.allInstances()->select(u | u.role = Role::ADMIN and u.active)->size() <= 1)
```
- **Where enforced:** `user-service/src/main/java/com/springfit/userservice/service/UserService.java` -> `deleteUser(Long id, String adminEmail)`.
