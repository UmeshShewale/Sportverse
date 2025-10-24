package com.biddingapp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamInfoDto {
    private Integer teamId;
    private String teamName;
    private Double remainingPurse;
    private Integer playerCount;
} 