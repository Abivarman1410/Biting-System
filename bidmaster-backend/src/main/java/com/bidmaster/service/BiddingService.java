package com.bidmaster.service;

import com.bidmaster.dto.BidRequest;
import com.bidmaster.dto.BidResponse;
import com.bidmaster.model.AuctionRoom;
import com.bidmaster.model.Bid;
import com.bidmaster.model.RoomParticipant;
import com.bidmaster.model.User;
import com.bidmaster.repository.AuctionRoomRepository;
import com.bidmaster.repository.BidRepository;
import com.bidmaster.repository.RoomParticipantRepository;
import com.bidmaster.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BiddingService {

    private final AuctionRoomRepository roomRepository;
    private final UserRepository userRepository;
    private final RoomParticipantRepository participantRepository;
    private final BidRepository bidRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationService notificationService;

    @Transactional
    public BidResponse placeBid(BidRequest request) {
        AuctionRoom room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (room.getStatus() != AuctionRoom.Status.ONGOING) {
            throw new RuntimeException("Auction is not ongoing");
        }

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        RoomParticipant rp = participantRepository.findFirstByRoomAndUser(room, user)
                .orElseThrow(() -> new RuntimeException("User is not a participant in this room"));

        if (rp.isRemoved()) {
            throw new RuntimeException("User has been removed from this room");
        }

        if (room.getHost().getId().equals(user.getId())) {
            throw new RuntimeException("Hosts cannot bid on their own auctions");
        }

        Double currentPrice = room.getStartPrice();
        List<Bid> bids = bidRepository.findByRoomOrderByBidAmountDesc(room);
        User previousBidder = null;
        if (!bids.isEmpty()) {
            previousBidder = bids.get(0).getUser();
            currentPrice = bids.get(0).getBidAmount() + room.getIncrementValue();
        } else {
            currentPrice = room.getStartPrice() + room.getIncrementValue();
        }

        if (room.getMaxPrice() != null && currentPrice > room.getMaxPrice()) {
            currentPrice = room.getMaxPrice();
            room.setStatus(AuctionRoom.Status.ENDED);
            room.setWinner(user);
            roomRepository.save(room);
        }

        Bid newBid = new Bid();
        newBid.setRoom(room);
        newBid.setUser(user);
        newBid.setBidAmount(currentPrice);
        bidRepository.save(newBid);

        if (previousBidder != null && !previousBidder.getId().equals(user.getId())) {
            notificationService.createNotification(
                    previousBidder,
                    "Outbid!",
                    "You have been outbid on " + room.getTitle(),
                    "BID_OUT",
                    "/room/" + room.getRoomCode());
        }

        BidResponse response = new BidResponse(
                room.getId(),
                currentPrice,
                user.getId(),
                user.getName(),
                room.getStatus() == AuctionRoom.Status.ENDED ? "Auction Ended!" : "New bid placed");

        messagingTemplate.convertAndSend("/topic/room/" + room.getId(), response);

        return response;
    }
}
