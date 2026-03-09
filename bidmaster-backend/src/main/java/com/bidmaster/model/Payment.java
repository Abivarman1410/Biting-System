package com.bidmaster.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "payments")
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id")
    private AuctionRoom room;

    private Double amount;
    private String gateway; // razorpay or cashfree
    private String paymentStatus; // SUCCESS, FAILED, PENDING
    private String transactionId;

    private LocalDateTime timestamp = LocalDateTime.now();
}
