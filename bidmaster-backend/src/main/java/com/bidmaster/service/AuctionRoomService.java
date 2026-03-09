package com.bidmaster.service;

import com.bidmaster.model.*;
import com.bidmaster.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuctionRoomService {

    private final AuctionRoomRepository auctionRoomRepository;
    private final UserRepository userRepository;
    private final RoomParticipantRepository participantRepository;
    private final BidRepository bidRepository;
    private final LocalStorageService localStorageService;
    private final NotificationService notificationService;
    private final FavoriteRepository favoriteRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final PaymentRepository paymentRepository;

    public AuctionRoom createRoom(
            String hostPhone,
            String title,
            String description,
            String category,
            String location,
            Double startPrice,
            Double maxPrice,
            Double incrementValue,
            LocalDateTime startTime,
            Long durationSeconds,
            MultipartFile image) {
        User host = userRepository.findByPhone(hostPhone)
                .orElseThrow(() -> new RuntimeException("Host not found"));

        if (host.getRole() != User.Role.HOST && host.getRole() != User.Role.ADMIN) {
            throw new RuntimeException("Only HOST can create auction rooms");
        }

        AuctionRoom room = new AuctionRoom();
        room.setHost(host);
        room.setTitle(title);
        room.setDescription(description);
        room.setCategory(category);
        room.setLocation(location);
        room.setStartPrice(startPrice);
        room.setMaxPrice(maxPrice);
        room.setIncrementValue(incrementValue);
        room.setStartTime(startTime);
        room.setDurationSeconds(durationSeconds);
        room.setRoomCode(generateRoomCode());
        room.setStatus(AuctionRoom.Status.UPCOMING);

        if (image != null && !image.isEmpty()) {
            String imageUrl = localStorageService.uploadImage(image);
            room.setImageUrl(imageUrl);
        }

        return auctionRoomRepository.save(room);
    }

    public java.util.List<AuctionRoom> getMyRooms(String hostPhone) {
        User host = userRepository.findByPhone(hostPhone)
                .orElseThrow(() -> new RuntimeException("Host not found"));
        return auctionRoomRepository.findByHost(host);
    }

    public AuctionRoom changeRoomStatus(String hostPhone, Long roomId, AuctionRoom.Status newStatus) {
        AuctionRoom room = auctionRoomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (!room.getHost().getPhone().equals(hostPhone)) {
            throw new RuntimeException("Only the host can change room status");
        }

        if (newStatus == AuctionRoom.Status.ONGOING) {
            room.setStartTime(LocalDateTime.now());
            if (room.getDurationSeconds() != null) {
                room.setEndTime(LocalDateTime.now().plusSeconds(room.getDurationSeconds()));
            }
        }

        if (newStatus == AuctionRoom.Status.STOPPED || newStatus == AuctionRoom.Status.ENDED) {
            java.util.List<Bid> bids = bidRepository.findByRoomOrderByBidAmountDesc(room);
            if (!bids.isEmpty()) {
                room.setWinner(bids.get(0).getUser());
            }
        }

        room.setStatus(newStatus);
        AuctionRoom updatedRoom = auctionRoomRepository.save(room);

        // Changed status, trigger notifications
        participantRepository.findByRoom(room).forEach(p -> {
            notificationService.createNotification(
                    p.getUser(),
                    "Auction Started!",
                    "The auction for " + room.getTitle() + " has begun. Join now!",
                    "AUCTION_START",
                    "/room/" + room.getRoomCode());
        });

        return updatedRoom;
    }

    public void addParticipant(String hostPhone, Long roomId, Long userId) {
        verifyHost(hostPhone, roomId);
        joinRoom(roomId, userId);
    }

    public void joinRoom(Long roomId, Long userId) {
        AuctionRoom room = auctionRoomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Optional<RoomParticipant> existing = participantRepository.findFirstByRoomAndUser(room, user);
        if (existing.isPresent()) {
            RoomParticipant rp = existing.get();
            rp.setRemoved(false);
            participantRepository.save(rp);
        } else {
            RoomParticipant newRp = new RoomParticipant();
            newRp.setRoom(room);
            newRp.setUser(user);
            newRp.setRemoved(false);
            participantRepository.save(newRp);
        }
    }

    public java.util.List<User> getParticipants(String hostPhone, Long roomId) {
        verifyHost(hostPhone, roomId);
        AuctionRoom room = auctionRoomRepository.findById(roomId).get();
        return participantRepository.findByRoom(room).stream()
                .filter(p -> !p.isRemoved())
                .map(RoomParticipant::getUser)
                .collect(java.util.stream.Collectors.toList());
    }

    public void removeParticipant(String hostPhone, Long roomId, Long userId) {
        verifyHost(hostPhone, roomId);
        AuctionRoom room = auctionRoomRepository.findById(roomId).get();
        User user = userRepository.findById(userId).orElseThrow();

        RoomParticipant rp = participantRepository.findFirstByRoomAndUser(room, user)
                .orElseThrow(() -> new RuntimeException("Participant not found in room"));
        rp.setRemoved(true);
        participantRepository.save(rp);
    }

    private void verifyHost(String hostPhone, Long roomId) {
        AuctionRoom room = auctionRoomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        if (!room.getHost().getPhone().equals(hostPhone)) {
            throw new RuntimeException("Unauthorized");
        }
    }

    @Transactional
    public void deleteRoom(String hostPhone, Long roomId) {
        AuctionRoom room = auctionRoomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        User user = userRepository.findByPhone(hostPhone)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!room.getHost().getPhone().equals(hostPhone) && user.getRole() != User.Role.ADMIN) {
            throw new RuntimeException("Unauthorized to delete this room");
        }

        // Efficiently delete associated data
        bidRepository.deleteByRoom(room);
        participantRepository.deleteByRoom(room);
        favoriteRepository.deleteByRoom(room);
        chatMessageRepository.deleteByRoom(room);
        paymentRepository.deleteByRoom(room);

        if (room.getImageUrl() != null) {
            localStorageService.deleteImage(room.getImageUrl());
        }

        auctionRoomRepository.delete(room);
    }

    private String generateRoomCode() {
        Random random = new Random();
        int code = 100000 + random.nextInt(900000);
        return String.valueOf(code);
    }
}
