package com.springfit.membershipservice;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.springfit.membershipservice.dto.MembershipPlanRequest;
import com.springfit.membershipservice.dto.MembershipRequest;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MembershipServiceTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Test
    void jwtRbacPlanSubscriptionAndCancelFlow() throws Exception {
        String adminToken = tokenFor(1L, "admin@springfit.com", "ADMIN");
        String memberToken = tokenFor(2L, "member@springfit.com", "MEMBER");

        MembershipPlanRequest plan = new MembershipPlanRequest();
        plan.setName("Gold Monthly");
        plan.setPrice(new BigDecimal("499.00"));
        plan.setDurationInDays(30);

        // Member cannot create plan -> 403
        mockMvc.perform(post("/api/membership-plans")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(plan)))
                .andExpect(status().isForbidden());

        // Admin creates plan -> 201
        MvcResult planRes = mockMvc.perform(post("/api/membership-plans")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(plan)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name", is("Gold Monthly")))
                .andReturn();
        long planId = objectMapper.readTree(planRes.getResponse().getContentAsString()).path("id").asLong();

        // Public GET plans -> 200
        mockMvc.perform(get("/api/membership-plans"))
                .andExpect(status().isOk());

        // Member cannot subscribe for another user -> 403
        MembershipRequest otherUserReq = new MembershipRequest();
        otherUserReq.setUserId(99L);
        otherUserReq.setPlanId(planId);
        mockMvc.perform(post("/api/memberships")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(otherUserReq)))
                .andExpect(status().isForbidden());

        // Member subscribes for self -> 201
        MembershipRequest ownReq = new MembershipRequest();
        ownReq.setUserId(2L);
        ownReq.setPlanId(planId);
        MvcResult subRes = mockMvc.perform(post("/api/memberships")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(ownReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is("ACTIVE")))
                .andReturn();
        long membershipId = objectMapper.readTree(subRes.getResponse().getContentAsString()).path("id").asLong();

        // Duplicate active membership -> 409
        mockMvc.perform(post("/api/memberships")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(ownReq)))
                .andExpect(status().isConflict());

        // Active check returns true -> 200
        mockMvc.perform(get("/api/memberships/user/2/active")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + memberToken))
                .andExpect(status().isOk())
                .andExpect(content().string("true"));

        // Cancel own membership -> 204
        mockMvc.perform(patch("/api/memberships/" + membershipId + "/cancel")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + memberToken))
                .andExpect(status().isNoContent());

        // Validation error returns unified { status, message, errors }
        MembershipPlanRequest invalidPlan = new MembershipPlanRequest();
        invalidPlan.setName("");
        invalidPlan.setPrice(BigDecimal.ZERO);
        invalidPlan.setDurationInDays(0);
        mockMvc.perform(post("/api/membership-plans")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidPlan)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status", is(400)))
                .andExpect(jsonPath("$.errors.name", notNullValue()));
    }

    private String tokenFor(Long userId, String email, String role) {
        return Jwts.builder()
                .subject(email)
                .claim("userId", userId)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 60_000))
                .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }
}
