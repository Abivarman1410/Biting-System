package com.bidmaster.controller;

import com.bidmaster.dto.PaymentCreateRequest;
import com.bidmaster.dto.PaymentVerifyRequest;
import com.bidmaster.model.Payment;
import com.bidmaster.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<Payment> createOrder(@RequestBody PaymentCreateRequest request) {
        return ResponseEntity
                .ok(paymentService.createOrder(request.getUserId(), request.getRoomId(), request.getAmount()));
    }

    @PostMapping("/verify")
    public ResponseEntity<Payment> verifyPayment(@RequestBody PaymentVerifyRequest request) {
        return ResponseEntity.ok(paymentService.verifyPayment(
                request.getTransactionId(),
                request.getPaymentSignature(),
                request.getPaymentId()));
    }
}
