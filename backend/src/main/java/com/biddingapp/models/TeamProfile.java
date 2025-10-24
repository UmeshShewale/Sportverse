package com.biddingapp.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "TeamProfile")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamProfile {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ProfileID")
    private Integer profileId;
    
    @Column(name = "TeamID", nullable = false)
    private Integer teamId;
    
    @Column(name = "Purse", nullable = false)
    private Double purse;
    
    @Column(name = "PlayerCount", nullable = false)
    private Integer playerCount;
    
    @OneToOne
    @JoinColumn(name = "TeamID", insertable = false, updatable = false)
    private Account account;
}