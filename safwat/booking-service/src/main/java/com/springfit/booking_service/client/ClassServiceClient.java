package com.springfit.booking_service.client;

import com.springfit.booking_service.exception.ApiException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.time.LocalDateTime;

@Component
public class ClassServiceClient {

    public record ClassInfo(
            Long id,
            String name,
            LocalDateTime startTime,
            LocalDateTime endTime,
            int capacity,
            int bookedCount,
            String status
    ) {
    }

    private final RestClient restClient;

    public ClassServiceClient(RestClient.Builder builder) {
        this.restClient = builder.baseUrl("http://class-service").build();
    }

    public ClassInfo getClassById(Long classId) {
        try {
            ClassInfo info = restClient.get()
                    .uri("/api/classes/{id}", classId)
                    .retrieve()
                    .body(ClassInfo.class);
            if (info == null) {
                throw new ApiException("Class not found", HttpStatus.NOT_FOUND);
            }
            return info;
        } catch (RestClientResponseException ex) {
            if (ex.getStatusCode().value() == 404) {
                throw new ApiException("Class not found", HttpStatus.NOT_FOUND);
            }
            throw new ApiException("Failed to fetch class details", HttpStatus.BAD_GATEWAY);
        } catch (RestClientException ex) {
            throw new ApiException("class-service is unavailable", HttpStatus.SERVICE_UNAVAILABLE);
        }
    }

    public void reserveSpot(Long classId, String bearerToken) {
        try {
            RestClient.RequestBodySpec req = restClient.patch()
                    .uri("/api/classes/{id}/reserve-spot", classId);
            if (bearerToken != null && !bearerToken.isBlank()) {
                req = req.header(HttpHeaders.AUTHORIZATION, "Bearer " + bearerToken);
            }
            req.retrieve().toBodilessEntity();
        } catch (RestClientResponseException ex) {
            if (ex.getStatusCode().value() == 404) {
                throw new ApiException("Class not found", HttpStatus.NOT_FOUND);
            }
            if (ex.getStatusCode().value() == 409) {
                throw new ApiException("Class is full or unavailable", HttpStatus.CONFLICT);
            }
            throw new ApiException("Could not reserve spot in class", HttpStatus.BAD_GATEWAY);
        } catch (RestClientException ex) {
            throw new ApiException("class-service is unavailable", HttpStatus.SERVICE_UNAVAILABLE);
        }
    }

    public void releaseSpot(Long classId, String bearerToken) {
        try {
            RestClient.RequestBodySpec req = restClient.patch()
                    .uri("/api/classes/{id}/release-spot", classId);
            if (bearerToken != null && !bearerToken.isBlank()) {
                req = req.header(HttpHeaders.AUTHORIZATION, "Bearer " + bearerToken);
            }
            req.retrieve().toBodilessEntity();
        } catch (RestClientResponseException ex) {
            HttpStatus status = HttpStatus.resolve(ex.getStatusCode().value());
            throw new ApiException(
                    "Could not release spot in class",
                    status != null ? status : HttpStatus.BAD_GATEWAY
            );
        } catch (RestClientException ex) {
            throw new ApiException("class-service is unavailable", HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
}
