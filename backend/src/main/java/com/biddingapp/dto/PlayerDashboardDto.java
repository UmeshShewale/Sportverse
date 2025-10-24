package com.biddingapp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PlayerDashboardDto {
    private String playerName;
    private String sportRole;
    private Double basePrice;
    private String status;
    private List<AuctionHistoryDto> auctionHistory;
} 