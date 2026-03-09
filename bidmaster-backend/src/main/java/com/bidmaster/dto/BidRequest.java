package com.bidmaster.dto;

import lombok.Data;

@Data
public class BidRequest {
    private Long userId;
    private Long roomId;
}
