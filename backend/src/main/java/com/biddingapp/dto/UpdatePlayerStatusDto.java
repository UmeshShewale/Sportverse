package com.biddingapp.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdatePlayerStatusDto {
    @NotNull(message = "Player ID is required")
    private Integer playerId;
    
    @NotNull(message = "Status is required")
    @Pattern(regexp = "^(accepted|rejected)$", message = "Status must be 'accepted' or 'rejected'")
    private String status;
} 