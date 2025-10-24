package com.biddingapp.controllers;

import com.biddingapp.dto.AuctionDto;
import com.biddingapp.models.Auction;
import com.biddingapp.services.AuctionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auctions")
public class AuctionController {
    
    @Autowired
    private AuctionService auctionService;
    
    @PostMapping
    public ResponseEntity<?> createAuction(@Valid @RequestBody AuctionDto auctionDto) {
        try {
            Auction auction = auctionService.createAuction(auctionDto);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Auction created successfully");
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
    
    @GetMapping
    public ResponseEntity<?> getAllAuctions() {
        List<Auction> auctions = auctionService.getAllAuctions();
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Auctions retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("auctions", auctions);
        response.put("count", auctions.size());
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{auctionId}")
    public ResponseEntity<?> getAuctionById(@PathVariable Integer auctionId) {
        return auctionService.getAuctionById(auctionId)
                .map(auction -> {
                    Map<String, Object> response = new HashMap<>();
                    response.put("message", "Auction retrieved successfully");
                    response.put("status", "SUCCESS");
                    response.put("auction", auction);
                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/player/{playerId}")
    public ResponseEntity<?> getAuctionsByPlayerId(@PathVariable Integer playerId) {
        List<Auction> auctions = auctionService.getAuctionsByPlayerId(playerId);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Player auctions retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("auctions", auctions);
        response.put("count", auctions.size());
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/team/{teamId}")
    public ResponseEntity<?> getAuctionsByTeamId(@PathVariable Integer teamId) {
        List<Auction> auctions = auctionService.getAuctionsByTeamId(teamId);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Team auctions retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("auctions", auctions);
        response.put("count", auctions.size());
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/player/{playerId}/top-bid")
    public ResponseEntity<?> getTopBidForPlayer(@PathVariable Integer playerId) {
        return auctionService.getTopBidForPlayer(playerId)
                .map(auction -> {
                    Map<String, Object> response = new HashMap<>();
                    response.put("message", "Top bid retrieved successfully");
                    response.put("status", "SUCCESS");
                    response.put("auction", auction);
                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/price-range")
    public ResponseEntity<?> getAuctionsByPriceRange(
            @RequestParam BigDecimal minPrice,
            @RequestParam BigDecimal maxPrice) {
        List<Auction> auctions = auctionService.getAuctionsByPriceRange(minPrice, maxPrice);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Auctions in price range retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("auctions", auctions);
        response.put("count", auctions.size());
        response.put("minPrice", minPrice);
        response.put("maxPrice", maxPrice);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/above-price")
    public ResponseEntity<?> getAuctionsAbovePrice(@RequestParam BigDecimal price) {
        List<Auction> auctions = auctionService.getAuctionsAbovePrice(price);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Auctions above price retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("auctions", auctions);
        response.put("count", auctions.size());
        response.put("thresholdPrice", price);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/above-average")
    public ResponseEntity<?> getAuctionsAboveAveragePrice() {
        List<Auction> auctions = auctionService.getAuctionsAboveAveragePrice();
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Auctions above average price retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("auctions", auctions);
        response.put("count", auctions.size());
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/player/{playerId}/count")
    public ResponseEntity<?> getAuctionCountByPlayer(@PathVariable Integer playerId) {
        long count = auctionService.getAuctionCountByPlayer(playerId);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Player auction count retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("playerId", playerId);
        response.put("count", count);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/team/{teamId}/count")
    public ResponseEntity<?> getAuctionCountByTeam(@PathVariable Integer teamId) {
        long count = auctionService.getAuctionCountByTeam(teamId);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Team auction count retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("teamId", teamId);
        response.put("count", count);
        return ResponseEntity.ok(response);
    }
    
    @PutMapping("/{auctionId}/price")
    public ResponseEntity<?> updateAuctionPrice(
            @PathVariable Integer auctionId,
            @RequestParam BigDecimal newPrice) {
        try {
            Auction auction = auctionService.updateAuctionPrice(auctionId, newPrice);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Auction price updated successfully");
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
    
    @DeleteMapping("/{auctionId}")
    public ResponseEntity<?> deleteAuction(@PathVariable Integer auctionId) {
        try {
            auctionService.deleteAuction(auctionId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Auction deleted successfully");
            response.put("status", "SUCCESS");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }
} 