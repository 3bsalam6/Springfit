package com.springfit.userservice.service;

import com.springfit.userservice.dto.AuthResponse;
import com.springfit.userservice.dto.CreateUserRequest;
import com.springfit.userservice.dto.LoginRequest;
import com.springfit.userservice.dto.RegisterRequest;
import com.springfit.userservice.dto.UserResponse;
import com.springfit.userservice.entity.Role;
import com.springfit.userservice.entity.User;
import com.springfit.userservice.exception.ApiException;
import com.springfit.userservice.repository.UserRepository;
import com.springfit.userservice.security.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    // Rule 1: Email must be unique; public registration always assigns MEMBER role.
    public AuthResponse register(RegisterRequest request) {
        User saved = createUserEntity(request.fullName(), request.email(), request.password(), Role.MEMBER);
        return new AuthResponse(jwtUtil.generateToken(saved), UserResponse.from(saved));
    }

    public UserResponse createUser(CreateUserRequest request) {
        User saved = createUserEntity(request.fullName(), request.email(), request.password(), request.role());
        return UserResponse.from(saved);
    }

    private User createUserEntity(String fullName, String rawEmail, String rawPassword, Role role) {
        String email = rawEmail.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Email is already registered");
        }

        User user = new User(
                fullName.trim(),
                email,
                passwordEncoder.encode(rawPassword),
                role
        );

        return userRepository.save(user);
    }

    // Rule 2: Only active accounts can log in; password is verified via BCrypt.
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Account is deactivated");
        }
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        return new AuthResponse(jwtUtil.generateToken(user), UserResponse.from(user));
    }

    public UserResponse getMyProfile(String email) {
        return UserResponse.from(findByEmail(email));
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(UserResponse::from).toList();
    }

    public List<UserResponse> getMembers() {
        return userRepository.findByRole(Role.MEMBER).stream().map(UserResponse::from).toList();
    }

    // Rule 3: Admin cannot delete themselves or the last active ADMIN.
    public void deleteUser(Long id, String adminEmail) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        User admin = findByEmail(adminEmail);

        if (target.getId().equals(admin.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "You cannot delete your own account");
        }
        if (target.getRole() == Role.ADMIN && target.isActive()
                && userRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {
            throw new ApiException(HttpStatus.CONFLICT, "Cannot delete the last active admin");
        }

        userRepository.delete(target);
    }

    private User findByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
