package com.bidmaster.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import java.util.NoSuchElementException;

import java.util.HashMap;
import java.util.Map;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {
        ex.printStackTrace();
        Map<String, Object> response = new HashMap<>();
        response.put("message", ex.getMessage());
        response.put("type", ex.getClass().getSimpleName());
        // Switching to 500 because 400 should only be for malformed requests,
        // not logic crashes which should be debugged as server errors.
        return ResponseEntity.status(500).body(response);
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, Object>> handleNotFound(NoSuchElementException ex) {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Resource not found: " + ex.getMessage());
        response.put("type", "NoSuchElementException");
        return ResponseEntity.status(404).body(response);
    }

    @ExceptionHandler(org.springframework.web.bind.MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, Object>> handleMissingParams(
            org.springframework.web.bind.MissingServletRequestParameterException ex) {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Missing parameter: " + ex.getParameterName());
        response.put("type", "MissingServletRequestParameterException");
        return ResponseEntity.status(400).body(response);
    }

    @ExceptionHandler(org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(
            org.springframework.web.method.annotation.MethodArgumentTypeMismatchException ex) {
        Map<String, Object> response = new HashMap<>();
        Class<?> requiredType = ex.getRequiredType();
        String typeName = requiredType != null ? requiredType.getSimpleName() : "unknown";
        response.put("message", "Invalid type for parameter: " + ex.getName() + ". Expected " + typeName);
        response.put("type", "MethodArgumentTypeMismatchException");
        return ResponseEntity.status(400).body(response);
    }

    @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, String>> handleMaxSizeExceeded(
            org.springframework.web.multipart.MaxUploadSizeExceededException ex) {
        Map<String, String> response = new HashMap<>();
        response.put("message", "File too large! Maximum allowed is 10MB.");
        return ResponseEntity.status(400).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(Exception ex) {
        ex.printStackTrace();
        Map<String, Object> response = new HashMap<>();
        response.put("message", "An unexpected server error occurred: " + ex.getMessage());
        response.put("type", ex.getClass().getSimpleName());
        return ResponseEntity.status(500).body(response);
    }
}
