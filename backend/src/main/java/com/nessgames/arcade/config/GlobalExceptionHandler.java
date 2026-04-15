package com.nessgames.arcade.config;

import com.nessgames.arcade.dto.ErrorResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ErrorResponse> handleConflict(IllegalStateException ex) {
        String error = ex.getMessage();
        HttpStatus status = HttpStatus.CONFLICT;

        if (error.contains("LOCKED")) {
            status = HttpStatus.FORBIDDEN;
        } else if (error.contains("INSUFFICIENT")) {
            status = HttpStatus.BAD_REQUEST;
        }

        return ResponseEntity.status(status).body(
            ErrorResponse.builder().error(error).message(ex.getMessage()).build()
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleBadRequest(IllegalArgumentException ex) {
        String error = ex.getMessage();
        HttpStatus status = HttpStatus.BAD_REQUEST;

        if (error.contains("CREDENTIALS") || error.contains("OTP")) {
            status = HttpStatus.UNAUTHORIZED;
        } else if (error.contains("NOT_FOUND")) {
            status = HttpStatus.NOT_FOUND;
        }

        return ResponseEntity.status(status).body(
            ErrorResponse.builder().error(error).message(ex.getMessage()).build()
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneric(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
            ErrorResponse.builder().error("INTERNAL_ERROR").message("An unexpected error occurred").build()
        );
    }
}
