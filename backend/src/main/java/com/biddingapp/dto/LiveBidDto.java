package com.biddingapp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LiveBidDto {
    private Integer playerId;
    private String playerName;
    private String sportRole;
    private Double basePrice;
    private Integer teamId;
    private String teamName;
    private BigDecimal currentBid;
    private BigDecimal highestBid;
    private String highestBidder;
    private LocalDateTime bidTime;
    private Long timeRemaining; // in seconds
    private String auctionStatus; // "active", "ended", "sold"
} 