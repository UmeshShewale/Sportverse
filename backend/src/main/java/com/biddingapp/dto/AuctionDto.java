package com.biddingapp.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuctionDto {
    
    @NotNull(message = "Player ID is required")
    private Integer playerId;
    
    @NotNull(message = "Team ID is required")
    private Integer teamId;
    
    @NotNull(message = "Final price is required")
    @DecimalMin(value = "0.01", message = "Final price must be greater than 0")
    private BigDecimal finalPrice;
} 