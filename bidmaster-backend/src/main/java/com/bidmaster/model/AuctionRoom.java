package com.bidmaster.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "auction_rooms")
public class AuctionRoom {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "host_id")
    private User host;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "winner_id")
    private User winner;

    private String title;
    private String description;
    private String category;
    private String location;
    private String imageUrl;

    private Double startPrice;
    private Double maxPrice;
    private Double incrementValue;

    private LocalDateTime startTime;
    private Long durationSeconds;
    private LocalDateTime endTime;

    @Column(unique = true)
    private String roomCode;

    @Enumerated(EnumType.STRING)
    private Status status;

    @Column(updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Status {
        UPCOMING, ONGOING, STOPPED, ENDED
    }
}
