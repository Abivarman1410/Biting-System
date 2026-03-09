package com.bidmaster.controller;

import com.bidmaster.dto.BidRequest;
import com.bidmaster.service.BiddingService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class BiddingController {

    private final BiddingService biddingService;

    @MessageMapping("/bid")
    public void placeBid(@Payload BidRequest request) {
        biddingService.placeBid(request);
    }
}
