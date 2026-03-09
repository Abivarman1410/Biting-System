package com.bidmaster.repository;

import com.bidmaster.model.RoomParticipant;
import com.bidmaster.model.AuctionRoom;
import com.bidmaster.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface RoomParticipantRepository extends JpaRepository<RoomParticipant, Long> {
    List<RoomParticipant> findByRoomId(Long roomId);

    List<RoomParticipant> findByRoom(AuctionRoom room);

    Optional<RoomParticipant> findFirstByRoomAndUser(AuctionRoom room, User user);

    long countByUser(User user);

    @Query("SELECT p.room FROM RoomParticipant p WHERE p.user = :user")
    List<AuctionRoom> findRoomsByUser(@Param("user") User user);

    List<RoomParticipant> findByUser(User user);

    void deleteByRoom(AuctionRoom room);
}
