package com.springfit.booking_service.dto;

import java.util.Map;

public class ErrorResponse {

    private int status;
    private String message;
    private Map<String , String> errors; // field and its error so i know where it is

    public ErrorResponse(int status, String message, Map<String, String> errors) {
        this.status = status;
        this.message = message;
        this.errors = errors;
    }

    public int getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public Map<String, String> getErrors() {
        return errors;
    }
}
