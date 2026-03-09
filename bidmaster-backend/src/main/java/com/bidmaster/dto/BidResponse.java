package com.bidmaster.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class BidResponse {
    private Long roomId;
    private Double currentPrice;
    private Long lastBidderId;
    private String lastBidderName;
    private String message;
}
