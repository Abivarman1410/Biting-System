package com.bidmaster.service;

public interface SmsService {
    void sendOtp(String phoneNumber, String otp);
}
