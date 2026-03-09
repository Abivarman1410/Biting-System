package com.bidmaster.service;

import com.bidmaster.config.CustomUserDetails;
import com.bidmaster.config.JwtService;
import com.bidmaster.dto.AuthResponse;
import com.bidmaster.dto.LoginRequest;
import com.bidmaster.dto.OtpVerifyRequest;
import com.bidmaster.dto.RegisterRequest;
import com.bidmaster.model.User;
import com.bidmaster.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final SmsService smsService;

    private final Map<String, String> otpStorage = new HashMap<>();

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByPhone(request.getPhone()).isPresent()) {
            throw new RuntimeException("User with this phone already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setPhone(request.getPhone());
        user.setLocation(request.getLocation());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        if (request.getRole() == User.Role.ADMIN) {
            throw new RuntimeException("Admins cannot be created via standard registration");
        }

        user.setRole(request.getRole() != null ? request.getRole() : User.Role.USER);
        user.setOtpVerified(false);

        userRepository.save(user);

        String otp = generateOtp();
        otpStorage.put(user.getPhone(), otp);
        smsService.sendOtp(user.getPhone(), otp);

        return new AuthResponse(null, user.getName(), user.getPhone(), user.getRole(), "OTP sent to phone");
    }

    public AuthResponse verifyOtp(OtpVerifyRequest request) {
        String cachedOtp = otpStorage.get(request.getPhone());
        if (cachedOtp == null || !cachedOtp.equals(request.getOtp())) {
            throw new RuntimeException("Invalid or expired OTP");
        }

        User user = userRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setOtpVerified(true);
        userRepository.save(user);
        otpStorage.remove(request.getPhone());

        var userDetails = new CustomUserDetails(user);
        var jwtToken = jwtService.generateToken(userDetails);

        return new AuthResponse(jwtToken, user.getName(), user.getPhone(), user.getRole(), "OTP verified successfully");
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getPhone(),
                        request.getPassword()));
        var user = userRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.isOtpVerified()) {
            throw new RuntimeException("Phone number not verified");
        }

        var userDetails = new CustomUserDetails(user);
        var jwtToken = jwtService.generateToken(userDetails);

        return new AuthResponse(jwtToken, user.getName(), user.getPhone(), user.getRole(), "Login successful");
    }

    public void createInitialAdmin() {
        if (userRepository.findByPhone("admin").isEmpty()) {
            User admin = new User();
            admin.setName("Admin");
            admin.setPhone("admin");
            admin.setLocation("HQ");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setRole(User.Role.ADMIN);
            admin.setOtpVerified(true);
            userRepository.save(admin);
        }
    }

    private String generateOtp() {
        Random random = new Random();
        int otp = 100000 + random.nextInt(900000);
        return String.valueOf(otp);
    }
}
