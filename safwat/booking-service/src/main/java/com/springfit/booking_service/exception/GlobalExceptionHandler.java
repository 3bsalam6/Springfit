package com.springfit.booking_service.exception;


import com.springfit.booking_service.dto.ErrorResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.ErrorResponseException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {


    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ErrorResponse> handleApiException(ApiException e){
        ErrorResponse response = new ErrorResponse(e.getStatus().value() , e.getMessage() ,  null);

        return ResponseEntity.status(e.getStatus()).body(response); //placing the status and body of the response
    }

    @ExceptionHandler(MethodArgumentNotValidException.class) //exception class for invalid validations inputs
    public ResponseEntity<ErrorResponse> handleValidationException(MethodArgumentNotValidException e){
        Map<String , String> errors = new HashMap<>();

        // same thing as for (eroor er : e)
        e.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField() , error.getDefaultMessage())
        );

        ErrorResponse response = new ErrorResponse(HttpStatus.BAD_REQUEST.value() , "validation incorrect" , errors);
        return ResponseEntity.badRequest().body(response);
    }


    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneralException(Exception e) {

        ErrorResponse response = new ErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "an unhandled error occurred : " + e.getMessage(),
                null
        );

        return ResponseEntity.internalServerError().body(response);
    }

}
