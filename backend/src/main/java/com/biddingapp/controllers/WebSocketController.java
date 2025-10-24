package com.biddingapp.controllers;

import com.biddingapp.dto.BidRequestDto;
import com.biddingapp.dto.LiveBidDto;
import com.biddingapp.services.LiveBiddingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Map;

@Controller
public class WebSocketController {

    @Autowired
    private LiveBiddingService liveBiddingService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    /**
     * Start an auction for a player
     */
    @MessageMapping("/auction/start")
    @SendTo("/topic/auction-start")
    public LiveBidDto startAuction(@Payload Map<String, Integer> payload) {
        try {
            System.out.println("Received start auction request with payload: " + payload);
            Integer playerId = payload.get("playerId");
            System.out.println("Player ID: " + playerId);
            
            if (playerId == null) {
                throw new IllegalArgumentException("Player ID is required");
            }
            
            LiveBidDto result = liveBiddingService.startAuction(playerId);
            System.out.println("Auction started successfully for player: " + playerId);
            return result;
        } catch (Exception e) {
            System.err.println("Error starting auction: " + e.getMessage());
            e.printStackTrace();
            messagingTemplate.convertAndSend("/topic/errors", 
                Map.of("error", e.getMessage(), "type", "auction_start_error"));
            return null;
        }
    }

    /**
     * Stop an ongoing auction
     */
    @MessageMapping("/auction/stop")
    @SendTo("/topic/auction-stop")
    public Map<String, Object> stopAuction(@Payload Map<String, Integer> payload) {
        try {
            Integer playerId = payload.get("playerId");
            if (playerId == null) {
                throw new IllegalArgumentException("Player ID is required");
            }
            liveBiddingService.stopAuction(playerId);
            return Map.of("status", "success", "message", "Auction stopped", "playerId", playerId);
        } catch (Exception e) {
            messagingTemplate.convertAndSend("/topic/errors", 
                Map.of("error", e.getMessage(), "type", "auction_stop_error"));
            return Map.of("status", "error", "message", e.getMessage(), "playerId", payload.get("playerId"));
        }
    }

    /**
     * Place a bid in an ongoing auction
     */
    @MessageMapping("/auction/bid")
    public void placeBid(@Payload BidRequestDto bidRequest) {
        try {
            if (bidRequest.getPlayerId() == null || bidRequest.getTeamId() == null || bidRequest.getBidAmount() == null) {
                throw new IllegalArgumentException("Player ID, Team ID, and Bid Amount are required");
            }
            
            LiveBidDto updatedBid = liveBiddingService.placeBid(bidRequest);
            
            // Broadcast the updated bid to all clients
            messagingTemplate.convertAndSend("/topic/auction-update", updatedBid);
            messagingTemplate.convertAndSend("/topic/auction/" + bidRequest.getPlayerId(), updatedBid);
            
            // Send a personal acknowledgment to the bidder
            messagingTemplate.convertAndSendToUser(
                bidRequest.getTeamId().toString(),
                "/queue/bid-response",
                Map.of("status", "success", "message", "Bid placed successfully", "bid", updatedBid)
            );
        } catch (Exception e) {
            // Send error to the specific team
            messagingTemplate.convertAndSendToUser(
                bidRequest.getTeamId().toString(),
                "/queue/bid-response",
                Map.of("status", "error", "message", e.getMessage())
            );
            
            // Broadcast error to all clients
            messagingTemplate.convertAndSend("/topic/errors", 
                Map.of("error", e.getMessage(), "type", "bid_error", "playerId", bidRequest.getPlayerId()));
        }
    }

    /**
     * Reset the auction timer (admin only)
     */
    @MessageMapping("/auction/reset-timer")
    @SendTo("/topic/auction-reset")
    public Map<String, Object> resetTimer(@Payload Map<String, Integer> payload) {
        try {
            Integer playerId = payload.get("playerId");
            if (playerId == null) {
                throw new IllegalArgumentException("Player ID is required");
            }
            liveBiddingService.resetTimer(playerId);
            return Map.of("status", "success", "message", "Timer reset", "playerId", playerId);
        } catch (Exception e) {
            messagingTemplate.convertAndSend("/topic/errors", 
                Map.of("error", e.getMessage(), "type", "timer_reset_error"));
            return Map.of("status", "error", "message", e.getMessage(), "playerId", payload.get("playerId"));
        }
    }

    /**
     * Get active auctions
     */
    @MessageMapping("/auction/active")
    @SendTo("/topic/active-auctions")
    public Map<String, Object> getActiveAuctions() {
        try {
            return liveBiddingService.getActiveAuctions();
        } catch (Exception e) {
            messagingTemplate.convertAndSend("/topic/errors", 
                Map.of("error", e.getMessage(), "type", "get_active_auctions_error"));
            return Map.of("status", "error", "message", e.getMessage());
        }
    }
}