package com.bidmaster.repository;

import com.bidmaster.model.Payment;
import com.bidmaster.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByUser(User user);

    List<Payment> findByUserOrderByTimestampDesc(User user);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(p.amount) FROM Payment p WHERE p.user = :user AND p.paymentStatus = 'SUCCESS'")
    Double sumAmountByUser(@Param("user") User user);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(p.amount) FROM Payment p WHERE p.room.host = :host AND p.paymentStatus = 'SUCCESS'")
    Double sumEarningsByHost(@Param("host") User host);

    void deleteByRoom(com.bidmaster.model.AuctionRoom room);
}
