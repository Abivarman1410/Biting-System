package com.bidmaster.controller;

import com.bidmaster.model.*;
import com.bidmaster.repository.*;
import com.bidmaster.service.AuctionRoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/host/auction")
@RequiredArgsConstructor
public class HostController {

    private final AuctionRoomService auctionRoomService;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;

    @GetMapping("/my-auctions")
    public ResponseEntity<java.util.List<AuctionRoom>> getMyRooms(Authentication authentication) {
        return ResponseEntity.ok(auctionRoomService.getMyRooms(authentication.getName()));
    }

    @PostMapping("/create")
    public ResponseEntity<AuctionRoom> createRoom(
            Authentication authentication,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam("startPrice") Double startPrice,
            @RequestParam(value = "maxPrice", required = false) Double maxPrice,
            @RequestParam("incrementValue") Double incrementValue,
            @RequestParam("startTime") String startTimeStr,
            @RequestParam("durationSeconds") Long durationSeconds,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        String hostPhone = authentication.getName();
        LocalDateTime startTime = LocalDateTime.parse(startTimeStr, DateTimeFormatter.ISO_DATE_TIME);

        AuctionRoom room = auctionRoomService.createRoom(
                hostPhone, title, description, category, location, startPrice, maxPrice,
                incrementValue, startTime, durationSeconds, image);
        return ResponseEntity.ok(room);
    }

    @PutMapping("/{id}/start")
    public ResponseEntity<AuctionRoom> startAuction(Authentication authentication, @PathVariable Long id) {
        return ResponseEntity
                .ok(auctionRoomService.changeRoomStatus(authentication.getName(), id, AuctionRoom.Status.ONGOING));
    }

    @PutMapping("/{id}/stop")
    public ResponseEntity<AuctionRoom> stopAuction(Authentication authentication, @PathVariable Long id) {
        return ResponseEntity
                .ok(auctionRoomService.changeRoomStatus(authentication.getName(), id, AuctionRoom.Status.STOPPED));
    }

    @PutMapping("/{id}/add-user/{userId}")
    public ResponseEntity<Void> addUser(Authentication authentication, @PathVariable Long id,
            @PathVariable Long userId) {
        auctionRoomService.addParticipant(authentication.getName(), id, userId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/remove-user/{userId}")
    public ResponseEntity<Void> removeUser(Authentication authentication, @PathVariable Long id,
            @PathVariable Long userId) {
        auctionRoomService.removeParticipant(authentication.getName(), id, userId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/participants")
    public ResponseEntity<java.util.List<com.bidmaster.model.User>> getParticipants(Authentication authentication,
            @PathVariable Long id) {
        return ResponseEntity.ok(auctionRoomService.getParticipants(authentication.getName(), id));
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getAnalytics(Authentication authentication) {
        String hostPhone = authentication.getName();
        List<AuctionRoom> myRooms = auctionRoomService.getMyRooms(hostPhone);
        User host = userRepository.findByPhone(hostPhone).orElseThrow();

        Map<String, Object> analytics = new HashMap<>();

        // Total Potential Earnings (sum of start prices of ended rooms)
        double totalPotentialEarnings = myRooms.stream()
                .filter(r -> r.getStatus() == AuctionRoom.Status.STOPPED)
                .mapToDouble(AuctionRoom::getStartPrice)
                .sum();

        analytics.put("totalEarnings", totalPotentialEarnings);

        Double realEarnings = paymentRepository.sumEarningsByHost(host);
        analytics.put("realEarnings", realEarnings != null ? realEarnings : 0.0);
        analytics.put("isVerified", host.isVerified());

        analytics.put("totalItems", myRooms.size());
        analytics.put("activeAuctions",
                myRooms.stream().filter(r -> r.getStatus() == AuctionRoom.Status.ONGOING).count());

        // Activity Graph Data (Past 7 days mock)
        List<Map<String, Object>> graphData = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            Map<String, Object> day = new HashMap<>();
            day.put("day", LocalDateTime.now().minusDays(i).getDayOfWeek().toString().substring(0, 3));
            day.put("earnings", (int) (Math.random() * 50000));
            day.put("bids", (int) (Math.random() * 100));
            graphData.add(day);
        }
        analytics.put("activityData", graphData);

        return ResponseEntity.ok(analytics);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAuction(Authentication authentication, @PathVariable Long id) {
        auctionRoomService.deleteRoom(authentication.getName(), id);
        return ResponseEntity.ok().build();
    }
}
