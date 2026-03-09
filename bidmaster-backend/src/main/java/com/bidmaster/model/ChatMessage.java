package com.bidmaster.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
public class ChatMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private AuctionRoom room;

    @ManyToOne
    private User sender;

    private String content;
    private LocalDateTime timestamp = LocalDateTime.now();
}
