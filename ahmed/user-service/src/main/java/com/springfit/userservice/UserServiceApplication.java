package com.springfit.userservice;

import com.springfit.userservice.entity.Role;
import com.springfit.userservice.entity.User;
import com.springfit.userservice.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class UserServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(UserServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedDefaultUsers(UserRepository userRepository, PasswordEncoder encoder) {
        return args -> {
            if (!userRepository.existsByEmailIgnoreCase("admin@springfit.com")) {
                userRepository.save(new User(
                        "Admin",
                        "admin@springfit.com",
                        encoder.encode("Admin@123"),
                        Role.ADMIN
                ));
            }
            if (!userRepository.existsByEmailIgnoreCase("coach@springfit.com")) {
                userRepository.save(new User(
                        "Coach",
                        "coach@springfit.com",
                        encoder.encode("Coach@123"),
                        Role.COACH
                ));
            }
        };
    }
}
