package com.biddingapp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamDashboardDto {
    private String teamName;
    private Double remainingPurse;
    private Integer playerCount;
    private List<PlayerInfoDto> availablePlayers;
    private List<AuctionHistoryDto> auctionHistory;
} 