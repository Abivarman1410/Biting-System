package com.bidmaster.dto;

import lombok.Data;

@Data
public class PaymentCreateRequest {
    private Long userId;
    private Long roomId;
    private Double amount;
}
