package com.biddingapp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuctionHistoryDto {
    private Integer auctionId;
    private Integer playerId;
    private String playerName;
    private Integer teamId;
    private String teamName;
    private BigDecimal finalPrice;
    private LocalDateTime timestamp;
    private String sportRole;
    
    // Constructor used in controllers
    public AuctionHistoryDto(String playerName, String teamName, BigDecimal finalPrice, LocalDateTime timestamp) {
        this.playerName = playerName;
        this.teamName = teamName;
        this.finalPrice = finalPrice;
        this.timestamp = timestamp;
    }
    
    // Constructor with sport role
    public AuctionHistoryDto(String playerName, String teamName, BigDecimal finalPrice, LocalDateTime timestamp, String sportRole) {
        this.playerName = playerName;
        this.teamName = teamName;
        this.finalPrice = finalPrice;
        this.timestamp = timestamp;
        this.sportRole = sportRole;
    }
}