package com.bidmaster.repository;

import com.bidmaster.model.AuctionRoom;
import com.bidmaster.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface AuctionRoomRepository extends JpaRepository<AuctionRoom, Long> {
    Optional<AuctionRoom> findByRoomCode(String roomCode);

    List<AuctionRoom> findByHost(User host);

    List<AuctionRoom> findByHostPhone(String phone);

    long countByWinner(User winner);

    @Query("SELECT r FROM AuctionRoom r WHERE (:category IS NULL OR r.category = :category) " +
            "AND (:location IS NULL OR lower(r.location) LIKE lower(CONCAT('%', :location, '%'))) " +
            "AND (:minPrice IS NULL OR r.startPrice >= :minPrice) " +
            "AND (:maxPrice IS NULL OR r.startPrice <= :maxPrice) " +
            "AND (r.status = 'ONGOING' OR r.status = 'UPCOMING')")
    List<AuctionRoom> searchRooms(@Param("category") String category, @Param("location") String location,
            @Param("minPrice") Double minPrice, @Param("maxPrice") Double maxPrice);
}
