package com.bidmaster.service;

import com.bidmaster.model.AuctionRoom;
import com.bidmaster.model.Payment;
import com.bidmaster.model.User;
import com.bidmaster.repository.AuctionRoomRepository;
import com.bidmaster.repository.PaymentRepository;
import com.bidmaster.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final AuctionRoomRepository auctionRoomRepository;
    private final PaymentRepository paymentRepository;

    public Map<String, Object> getDashboardMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalUsers", userRepository.count());
        metrics.put("totalAuctions", auctionRoomRepository.count());

        List<Payment> payments = paymentRepository.findAll();
        double totalEarnings = payments.stream()
                .filter(p -> p.getPaymentStatus().equals("SUCCESS"))
                .mapToDouble(Payment::getAmount)
                .sum();

        metrics.put("totalEarnings", totalEarnings);

        long successBids = payments.stream().filter(p -> p.getPaymentStatus().equals("SUCCESS")).count();
        long failedBids = payments.stream().filter(p -> p.getPaymentStatus().equals("FAILED")).count();

        metrics.put("successfulPayments", successBids);
        metrics.put("failedPayments", failedBids);

        return metrics;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<AuctionRoom> getAllAuctions() {
        return auctionRoomRepository.findAll();
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }
}
