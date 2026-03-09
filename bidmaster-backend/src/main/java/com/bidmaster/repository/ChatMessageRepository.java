package com.bidmaster.repository;

import com.bidmaster.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByRoomIdOrderByTimestampAsc(Long roomId);

    void deleteByRoom(com.bidmaster.model.AuctionRoom room);
}
