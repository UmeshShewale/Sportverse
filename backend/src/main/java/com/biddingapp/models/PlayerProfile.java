package com.biddingapp.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "PlayerProfile")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PlayerProfile {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ProfileID")
    private Integer profileId;
    
    @Column(name = "PlayerID", nullable = false)
    private Integer playerId;
    
    @Column(name = "SportRole", nullable = false)
    private String sportRole; // Batsman, Bowler, Keeper
    
    @Column(name = "BasePrice", nullable = false)
    private Double basePrice;
    
    @Column(name = "Status", nullable = false)
    private String status; // inprogress, sold, etc.
    
    @Column(name = "Experience", length = 500)
    private String experience; // Player's experience description (max 500 chars)
    
    @Column(name = "Achievements", length = 500)
    private String achievements; // Player's achievements description (max 500 chars)
    
    @OneToOne
    @JoinColumn(name = "PlayerID", insertable = false, updatable = false)
    private Account account;
}