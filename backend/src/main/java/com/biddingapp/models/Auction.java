package com.biddingapp.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "Auction")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Auction {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "AuctionID")
    private Integer auctionId;
    
    @Column(name = "PlayerID", nullable = false)
    private Integer playerId;
    
    @Column(name = "TeamID", nullable = false)
    private Integer teamId;
    
    @Column(name = "FinalPrice", nullable = false, precision = 18, scale = 2)
    private BigDecimal finalPrice;
    
    @Column(name = "Timestamp")
    private LocalDateTime timestamp;
    
    // Many-to-One relationship with Player (Account)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PlayerID", insertable = false, updatable = false)
    private Account player;
    
    // Many-to-One relationship with Team (Account)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "TeamID", insertable = false, updatable = false)
    private Account team;
    
    // Pre-persist method to set timestamp
    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
} 