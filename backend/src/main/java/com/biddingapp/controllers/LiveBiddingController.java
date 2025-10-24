package com.biddingapp.controllers;

import com.biddingapp.dto.BidRequestDto;
import com.biddingapp.dto.LiveBidDto;
import com.biddingapp.dto.AuctionHistoryDto;
import com.biddingapp.services.LiveBiddingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/live-bidding")
public class LiveBiddingController {
    
    @Autowired
    private LiveBiddingService liveBiddingService;
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    @PostMapping("/start-auction/{playerId}")
    public ResponseEntity<?> startAuction(@PathVariable Integer playerId) {
        try {
            LiveBidDto auction = liveBiddingService.startAuction(playerId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Auction started successfully");
            response.put("status", "SUCCESS");
            response.put("auction", auction);
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PostMapping("/place-bid")
    public ResponseEntity<?> placeBid(@Valid @RequestBody BidRequestDto bidRequest) {
        try {
            LiveBidDto auction = liveBiddingService.placeBid(bidRequest);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Bid placed successfully");
            response.put("status", "SUCCESS");
            response.put("auction", auction);
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/active-auctions")
    public ResponseEntity<?> getActiveAuctions() {
        Map<String, Object> activeAuctions = liveBiddingService.getActiveAuctions();
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Active auctions retrieved successfully");
        response.put("status", "SUCCESS");
        response.putAll(activeAuctions);
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/auction-status/{playerId}")
    public ResponseEntity<?> getAuctionStatus(@PathVariable Integer playerId) {
        LiveBidDto auction = liveBiddingService.getAuctionStatus(playerId);
        
        if (auction != null) {
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Auction status retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("auction", auction);
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> response = new HashMap<>();
            response.put("message", "No active auction found for this player");
            response.put("status", "ERROR");
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/stop-auction/{playerId}")
    public ResponseEntity<?> stopAuction(@PathVariable Integer playerId) {
        try {
            liveBiddingService.stopAuction(playerId);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Auction stopped successfully");
            response.put("status", "SUCCESS");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error stopping auction: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }

    // New endpoints for frontend compatibility
    
    @GetMapping("/eligible-players")
    public ResponseEntity<?> getEligiblePlayers() {
        try {
            List<com.biddingapp.models.PlayerProfile> eligiblePlayers = liveBiddingService.getEligiblePlayers();
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Eligible players retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("data", eligiblePlayers);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error fetching eligible players: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/history")
    public ResponseEntity<?> getAuctionHistory() {
        try {
            List<AuctionHistoryDto> auctionHistory = liveBiddingService.getAuctionHistory();
            
            System.out.println("Returning auction history with " + auctionHistory.size() + " records");
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Auction history retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("data", auctionHistory);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Error fetching auction history: " + e.getMessage());
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error fetching auction history: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/history/team/{teamId}")
    public ResponseEntity<?> getTeamAuctionHistory(@PathVariable Integer teamId) {
        try {
            List<AuctionHistoryDto> teamHistory = liveBiddingService.getTeamAuctionHistory(teamId);
            
            System.out.println("Returning team auction history for team " + teamId + " with " + teamHistory.size() + " records");
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Team auction history retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("data", teamHistory);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Error fetching team auction history for team " + teamId + ": " + e.getMessage());
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error fetching team auction history: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/history/all")
    public ResponseEntity<?> getAllAuctionHistory() {
        try {
            List<AuctionHistoryDto> allHistory = liveBiddingService.getAuctionHistory();
            
            System.out.println("Returning all auction history with " + allHistory.size() + " records");
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "All auction history retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("data", allHistory);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Error fetching all auction history: " + e.getMessage());
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error fetching all auction history: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    // WebSocket message handlers
    @MessageMapping("/bid")
    @SendTo("/topic/auction/{playerId}")
    public LiveBidDto handleBid(BidRequestDto bidRequest) {
        try {
            return liveBiddingService.placeBid(bidRequest);
        } catch (Exception e) {
            // Return error through WebSocket
            messagingTemplate.convertAndSend("/topic/errors", 
                Map.of("error", e.getMessage(), "playerId", bidRequest.getPlayerId()));
            return null;
        }
    }
    
    @MessageMapping("/start")
    @SendTo("/topic/auction/{playerId}")
    public LiveBidDto handleStartAuction(Integer playerId) {
        try {
            return liveBiddingService.startAuction(playerId);
        } catch (Exception e) {
            messagingTemplate.convertAndSend("/topic/errors", 
                Map.of("error", e.getMessage(), "playerId", playerId));
            return null;
        }
    }
} 