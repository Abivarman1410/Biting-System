package com.bidmaster.service;

import org.springframework.stereotype.Service;

@Service
public class MockSmsService implements SmsService {
    @Override
    public void sendOtp(String phoneNumber, String otp) {
        System.out.println("=================================================");
        System.out.println("MOCK SMS: Sending OTP " + otp + " to " + phoneNumber);
        System.out.println("=================================================");
    }
}
