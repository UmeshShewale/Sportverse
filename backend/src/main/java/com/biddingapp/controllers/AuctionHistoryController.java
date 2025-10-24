package com.biddingapp.controllers;

import com.biddingapp.dto.AuctionHistoryDto;
import com.biddingapp.models.PlayerProfile;
import com.biddingapp.services.LiveBiddingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auction")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuctionHistoryController {

    @Autowired
    private LiveBiddingService liveBiddingService;

    @GetMapping("/history")
    public ResponseEntity<?> getAllAuctionHistory() {
        List<AuctionHistoryDto> auctionHistory = liveBiddingService.getAuctionHistory();
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Auction history retrieved successfully");
        response.put("data", auctionHistory);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history/team/{teamId}")
    public ResponseEntity<?> getTeamAuctionHistory(@PathVariable Integer teamId) {
        List<AuctionHistoryDto> auctionHistory = liveBiddingService.getTeamAuctionHistory(teamId);
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Team auction history retrieved successfully");
        response.put("data", auctionHistory);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history/player/{playerId}")
    public ResponseEntity<?> getPlayerAuctionHistory(@PathVariable Integer playerId) {
        List<AuctionHistoryDto> auctionHistory = liveBiddingService.getPlayerAuctionHistory(playerId);
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Player auction history retrieved successfully");
        response.put("data", auctionHistory);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/eligible-players")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getEligiblePlayers() {
        List<PlayerProfile> eligiblePlayers = liveBiddingService.getEligiblePlayers();
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Eligible players retrieved successfully");
        response.put("data", eligiblePlayers);
        return ResponseEntity.ok(response);
    }
}