package com.bidmaster.repository;

import com.bidmaster.model.AuctionRoom;
import com.bidmaster.model.Bid;
import com.bidmaster.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByRoomOrderByBidAmountDesc(AuctionRoom room);

    List<Bid> findByRoomIdOrderByTimestampDesc(Long roomId);

    Optional<Bid> findTopByRoomIdOrderByBidAmountDesc(Long roomId);

    List<Bid> findByUserOrderByTimestampDesc(User user);

    List<Bid> findByUser(User user);

    @Query("SELECT COUNT(DISTINCT b.room) FROM Bid b WHERE b.user = :user AND b.room.status = 'ONGOING'")
    long countActiveBidsByUser(@Param("user") User user);

    List<Bid> findTop5ByUserOrderByTimestampDesc(User user);

    void deleteByRoom(AuctionRoom room);
}
