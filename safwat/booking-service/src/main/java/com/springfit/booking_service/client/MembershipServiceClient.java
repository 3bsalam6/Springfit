package com.springfit.booking_service.client;

import com.springfit.booking_service.exception.ApiException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

@Component
public class MembershipServiceClient {

    private final RestClient restClient;

    public MembershipServiceClient(RestClient.Builder builder) {
        this.restClient = builder.baseUrl("http://membership-service").build();
    }

    public boolean hasActiveMembership(Long userId, String bearerToken) {
        try {
            RestClient.RequestHeadersSpec<?> req = restClient.get()
                    .uri("/api/memberships/user/{userId}/active", userId);

            if (bearerToken != null && !bearerToken.isBlank()) {
                req = req.header(HttpHeaders.AUTHORIZATION, "Bearer " + bearerToken);
            }

            Boolean result = req.retrieve().body(Boolean.class);
            return Boolean.TRUE.equals(result);
        } catch (RestClientResponseException ex) {
            HttpStatus status = HttpStatus.resolve(ex.getStatusCode().value());
            throw new ApiException(
                    "Membership check failed: " + ex.getStatusText(),
                    status != null ? status : HttpStatus.BAD_GATEWAY
            );
        } catch (RestClientException ex) {
            throw new ApiException("membership-service is unavailable", HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
}
