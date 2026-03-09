package com.bidmaster.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
public class Report {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private User reporter;

    @ManyToOne
    private User reportedUser;

    private String reason;
    private String description;
    private LocalDateTime timestamp = LocalDateTime.now();
    private boolean resolved;
}
