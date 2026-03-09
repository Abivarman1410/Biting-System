package com.bidmaster.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private Role role; // USER, HOST, ADMIN

    private String name;
    private String phone;
    private String location;
    private String bio;
    private boolean verified;
    @JsonIgnore
    private String passwordHash;
    private boolean otpVerified;

    @Column(updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Role {
        USER, HOST, ADMIN
    }
}
