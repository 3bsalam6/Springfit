package com.springfit.userservice.dto;

import com.springfit.userservice.entity.Role;
import com.springfit.userservice.entity.User;

public record UserResponse(Long id, String fullName, String email, Role role, boolean active) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole(), user.isActive());
    }
}
