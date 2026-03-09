package com.bidmaster.controller;

import com.bidmaster.model.AuctionRoom;
import com.bidmaster.model.Favorite;
import com.bidmaster.model.User;
import com.bidmaster.repository.AuctionRoomRepository;
import com.bidmaster.repository.FavoriteRepository;
import com.bidmaster.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final AuctionRoomRepository auctionRoomRepository;

    @GetMapping
    public ResponseEntity<List<Favorite>> getFavorites(Authentication authentication) {
        User user = userRepository.findByPhone(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(favoriteRepository.findByUser(user));
    }

    @PostMapping("/{roomId}")
    public ResponseEntity<?> addFavorite(Authentication authentication, @PathVariable Long roomId) {
        User user = userRepository.findByPhone(authentication.getName()).orElseThrow();
        AuctionRoom room = auctionRoomRepository.findById(roomId).orElseThrow();

        if (favoriteRepository.findByUserAndRoom(user, room).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Already in favorites"));
        }

        Favorite favorite = new Favorite();
        favorite.setUser(user);
        favorite.setRoom(room);
        favoriteRepository.save(favorite);

        return ResponseEntity.ok(Map.of("message", "Added to favorites"));
    }

    @DeleteMapping("/{roomId}")
    @Transactional
    public ResponseEntity<?> removeFavorite(Authentication authentication, @PathVariable Long roomId) {
        User user = userRepository.findByPhone(authentication.getName()).orElseThrow();
        AuctionRoom room = auctionRoomRepository.findById(roomId).orElseThrow();

        favoriteRepository.deleteByUserAndRoom(user, room);
        return ResponseEntity.ok(Map.of("message", "Removed from favorites"));
    }

    @GetMapping("/{roomId}/check")
    public ResponseEntity<Map<String, Boolean>> isFavorite(Authentication authentication, @PathVariable Long roomId) {
        User user = userRepository.findByPhone(authentication.getName()).orElseThrow();
        AuctionRoom room = auctionRoomRepository.findById(roomId).orElseThrow();
        boolean exists = favoriteRepository.findByUserAndRoom(user, room).isPresent();
        return ResponseEntity.ok(Map.of("isFavorite", exists));
    }
}
