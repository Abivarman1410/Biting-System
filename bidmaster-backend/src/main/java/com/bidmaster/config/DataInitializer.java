package com.bidmaster.config;

import com.bidmaster.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final AuthService authService;

    @Override
    public void run(String... args) {
        authService.createInitialAdmin();
    }
}
