
package com.springfit.booking_service.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                .authorizeHttpRequests(auth -> auth

                        // members only can create bookings
                        .requestMatchers(HttpMethod.POST, "/api/bookings").hasRole("MEMBER")

                        // members can access their own bookings only
                        .requestMatchers(HttpMethod.GET, "/api/bookings").hasAnyRole("MEMBER", "ADMIN")
                        // admins only can view all bookings belonging to a class
                        .requestMatchers("/api/bookings/class/**").hasRole("ADMIN")

                        // members and admins can patch
                        .requestMatchers(HttpMethod.PATCH, "/api/bookings/*/cancel").hasAnyRole("MEMBER" , "ADMIN")


                        // members and admins can view any individual booking
                        .requestMatchers("/api/bookings/*").hasAnyRole("MEMBER", "ADMIN")

                        // Everything else requires authentication
                        .anyRequest().authenticated()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}
