package com.bidmaster.controller;

import com.bidmaster.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final com.bidmaster.service.AuctionRoomService auctionRoomService;

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        return ResponseEntity.ok(adminService.getDashboardMetrics());
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/auctions")
    public ResponseEntity<?> getAllAuctions() {
        return ResponseEntity.ok(adminService.getAllAuctions());
    }

    @GetMapping("/payments")
    public ResponseEntity<?> getAllPayments() {
        return ResponseEntity.ok(adminService.getAllPayments());
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/auction/{roomId}")
    public ResponseEntity<Void> deleteAuction(org.springframework.security.core.Authentication authentication,
            @PathVariable Long roomId) {
        auctionRoomService.deleteRoom(authentication.getName(), roomId);
        return ResponseEntity.ok().build();
    }
}
