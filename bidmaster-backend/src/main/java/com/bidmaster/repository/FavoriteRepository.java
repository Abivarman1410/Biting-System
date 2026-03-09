package com.bidmaster.repository;

import com.bidmaster.model.User;
import com.bidmaster.model.AuctionRoom;
import com.bidmaster.model.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUserOrderByCreatedAtDesc(User user);

    List<Favorite> findByUser(User user);

    @Query("SELECT f.room FROM Favorite f WHERE f.user = :user")
    List<AuctionRoom> findRoomsByUser(@Param("user") User user);

    Optional<Favorite> findByUserAndRoom(User user, AuctionRoom room);

    void deleteByUserAndRoom(User user, AuctionRoom room);

    void deleteByRoom(AuctionRoom room);
}
