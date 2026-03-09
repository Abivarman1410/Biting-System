package com.bidmaster.dto;

import lombok.Data;

@Data
public class PaymentVerifyRequest {
    private String transactionId;
    private String paymentId;
    private String paymentSignature;
}
