package com.biddingapp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PlayerInfoDto {
    private Integer playerId;
    private String playerName;
    private String sportRole;
    private Double basePrice;
    private String status;
    private String experience;
    private String achievements;
} 