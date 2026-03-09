package com.bidmaster.controller;

import com.bidmaster.model.*;
import com.bidmaster.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final ReportRepository reportRepository;
    private final PaymentRepository paymentRepository;
    private final AuctionRoomRepository auctionRoomRepository;
    private final BidRepository bidRepository;
    private final FavoriteRepository favoriteRepository;
    private final RoomParticipantRepository participantRepository;
    private final com.bidmaster.service.AuctionRoomService auctionRoomService;

    @GetMapping("/auction/{code}")
    public ResponseEntity<AuctionRoom> getRoomByCode(@PathVariable String code) {
        return ResponseEntity.ok(auctionRoomRepository.findByRoomCode(code)
                .orElseThrow(() -> new java.util.NoSuchElementException("Room with code " + code + " not found")));
    }

    @PostMapping("/auction/{id}/join")
    public ResponseEntity<Void> joinAuction(Authentication authentication, @PathVariable Long id) {
        User user = userRepository.findByPhone(authentication.getName()).orElseThrow();
        auctionRoomService.joinRoom(id, user.getId());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/profile")
    public ResponseEntity<User> getMyProfile(Authentication authentication) {
        return ResponseEntity.ok(userRepository.findByPhone(authentication.getName()).orElseThrow());
    }

    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(Authentication authentication, @RequestBody Map<String, String> updates) {
        User user = userRepository.findByPhone(authentication.getName()).orElseThrow();
        if (updates.containsKey("name"))
            user.setName(updates.get("name"));
        if (updates.containsKey("location"))
            user.setLocation(updates.get("location"));
        if (updates.containsKey("bio"))
            user.setBio(updates.get("bio"));
        return ResponseEntity.ok(userRepository.save(user));
    }

    @PostMapping("/report/{targetUserId}")
    public ResponseEntity<Void> reportUser(Authentication authentication, @PathVariable Long targetUserId,
            @RequestBody Map<String, String> body) {
        User reporter = userRepository.findByPhone(authentication.getName()).orElseThrow();
        User reported = userRepository.findById(targetUserId).orElseThrow();

        Report report = new Report();
        report.setReporter(reporter);
        report.setReportedUser(reported);
        report.setReason(body.get("reason"));
        report.setDescription(body.get("description"));
        report.setTimestamp(LocalDateTime.now());
        reportRepository.save(report);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<Payment>> getTransactions(Authentication authentication) {
        User user = userRepository.findByPhone(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(paymentRepository.findByUserOrderByTimestampDesc(user));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(Authentication authentication) {
        String phone = authentication.getName();
        User user = userRepository.findByPhone(phone).orElseThrow();

        Map<String, Object> stats = new HashMap<>();
        stats.put("user", user);
        stats.put("totalSpent", paymentRepository.sumAmountByUser(user));
        stats.put("itemsWon", auctionRoomRepository.countByWinner(user));
        stats.put("activeBids", bidRepository.countActiveBidsByUser(user));

        long joinedCount = participantRepository.countByUser(user);
        long wonCount = auctionRoomRepository.countByWinner(user);
        stats.put("successRate", joinedCount == 0 ? 0 : (wonCount * 100 / joinedCount));

        stats.put("recentBids", bidRepository.findTop5ByUserOrderByTimestampDesc(user));
        stats.put("joinedRooms", participantRepository.findRoomsByUser(user));
        stats.put("savedAuctions", favoriteRepository.findRoomsByUser(user));

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<AuctionRoom>> getRecommendations(Authentication authentication) {
        User user = userRepository.findByPhone(authentication.getName()).orElseThrow();
        List<Bid> myBids = bidRepository.findByUser(user);

        Set<String> myCategories = new HashSet<>();
        for (Bid bid : myBids) {
            if (bid.getRoom().getCategory() != null) {
                myCategories.add(bid.getRoom().getCategory());
            }
        }

        if (myCategories.isEmpty()) {
            return ResponseEntity.ok(auctionRoomRepository.findAll().stream()
                    .filter(r -> r.getStatus() == AuctionRoom.Status.ONGOING)
                    .limit(5).toList());
        }

        return ResponseEntity.ok(auctionRoomRepository.findAll().stream()
                .filter(r -> r.getStatus() == AuctionRoom.Status.ONGOING)
                .filter(r -> myCategories.contains(r.getCategory()))
                .limit(5).toList());
    }
}
