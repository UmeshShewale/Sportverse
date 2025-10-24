package com.biddingapp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardDto {
    private List<PlayerInfoDto> allPlayers;
    private List<PlayerInfoDto> acceptedPlayers;
    private List<TeamInfoDto> allTeams;
    private List<AuctionHistoryDto> auctionHistory;
} 