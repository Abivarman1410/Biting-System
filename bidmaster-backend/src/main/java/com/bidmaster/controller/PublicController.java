package com.bidmaster.controller;

import com.bidmaster.model.AuctionRoom;
import com.bidmaster.repository.AuctionRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final AuctionRoomRepository auctionRoomRepository;

    @GetMapping("/rooms")
    public ResponseEntity<List<AuctionRoom>> getAllRooms() {
        return ResponseEntity.ok(auctionRoomRepository.findAll());
    }

    @GetMapping("/search")
    public ResponseEntity<List<AuctionRoom>> searchAuctions(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice) {
        return ResponseEntity.ok(auctionRoomRepository.searchRooms(category, location, minPrice, maxPrice));
    }
}
