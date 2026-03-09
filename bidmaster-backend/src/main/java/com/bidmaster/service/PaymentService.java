package com.bidmaster.service;

import com.bidmaster.model.AuctionRoom;
import com.bidmaster.model.Payment;
import com.bidmaster.model.User;
import com.bidmaster.repository.AuctionRoomRepository;
import com.bidmaster.repository.PaymentRepository;
import com.bidmaster.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final AuctionRoomRepository roomRepository;
    private final UserRepository userRepository;

    public Payment createOrder(Long userId, Long roomId, Double amount) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        AuctionRoom room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (room.getStatus() != AuctionRoom.Status.ENDED) {
            throw new RuntimeException("Auction must be ended to initiate payment");
        }

        String mockOrderId = "order_" + UUID.randomUUID().toString().substring(0, 10);

        Payment payment = new Payment();
        payment.setUser(user);
        payment.setRoom(room);
        payment.setAmount(amount);
        payment.setGateway("razorpay");
        payment.setPaymentStatus("PENDING");
        payment.setTransactionId(mockOrderId);

        return paymentRepository.save(payment);
    }

    public Payment verifyPayment(String transactionId, String paymentSignature, String paymentId) {
        Payment payment = paymentRepository.findAll().stream()
                .filter(p -> p.getTransactionId().equals(transactionId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Payment record not found"));

        payment.setPaymentStatus("SUCCESS");
        return paymentRepository.save(payment);
    }
}
