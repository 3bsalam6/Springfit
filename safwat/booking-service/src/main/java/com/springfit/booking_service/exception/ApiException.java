package com.springfit.booking_service.exception;

import org.springframework.http.HttpStatus;

public class ApiException extends RuntimeException{

    private final HttpStatus status; // to throw formalized http status not just the message

    public ApiException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() { // no setter cuz its final
        return status;
    }
}
