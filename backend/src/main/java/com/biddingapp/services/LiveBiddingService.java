package com.biddingapp.services;

import com.biddingapp.dto.BidRequestDto;
import com.biddingapp.dto.LiveBidDto;
import com.biddingapp.dto.AuctionHistoryDto;
import com.biddingapp.models.Account;
import com.biddingapp.models.PlayerProfile;
import com.biddingapp.models.TeamProfile;
import com.biddingapp.models.Auction;
import com.biddingapp.repositories.AuthRepository;
import com.biddingapp.repositories.PlayerProfileRepository;
import com.biddingapp.repositories.TeamProfileRepository;
import com.biddingapp.repositories.AuctionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class LiveBiddingService {
    
    @Autowired
    private AuthRepository authRepository;
    
    @Autowired
    private PlayerProfileRepository playerProfileRepository;
    
    @Autowired
    private TeamProfileRepository teamProfileRepository;
    
    @Autowired
    private AuctionRepository auctionRepository;
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(10);
    private final Map<Integer, LiveBidDto> activeAuctions = new ConcurrentHashMap<>();
    private final Map<Integer, Long> auctionTimers = new ConcurrentHashMap<>();
    private final Map<Integer, ScheduledFuture<?>> timerTasks = new ConcurrentHashMap<>();
    private final Map<Integer, Map<Integer, BigDecimal>> tempTeamPurseReductions = new ConcurrentHashMap<>();
    
    private static final long AUCTION_DURATION_SECONDS = 120; // 2 minutes
    
    public LiveBidDto startAuction(Integer playerId) {
        try {
            // Get player details
            PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(playerId)
                    .orElseThrow(() -> new IllegalArgumentException("Player not found"));
            
            if (!"accepted".equals(playerProfile.getStatus())) {
                throw new IllegalArgumentException("Player must be accepted to start auction");
            }
            
            // Check if player is already in an active auction
            if (activeAuctions.containsKey(playerId)) {
                throw new IllegalArgumentException("Player is already in an active auction");
            }
            
            Account playerAccount = authRepository.findById(playerId)
                    .orElseThrow(() -> new IllegalArgumentException("Player account not found"));
            
            // Create live bid DTO
            LiveBidDto liveBid = new LiveBidDto(
                playerId,
                playerAccount.getName(),
                playerProfile.getSportRole(),
                playerProfile.getBasePrice(),
                null,
                null,
                BigDecimal.valueOf(playerProfile.getBasePrice()),
                BigDecimal.valueOf(playerProfile.getBasePrice()),
                null,
                LocalDateTime.now(),
                AUCTION_DURATION_SECONDS,
                "active"
            );
            
            // Store active auction
            activeAuctions.put(playerId, liveBid);
            
            // Initialize temporary purse reductions for this auction
            tempTeamPurseReductions.put(playerId, new ConcurrentHashMap<>());
            
            // Start timer
            startAuctionTimer(playerId);
            
            // Update player status to "in_auction"
            playerProfile.setStatus("in_auction");
            playerProfileRepository.save(playerProfile);
            
            // Broadcast auction start to all connected clients
            messagingTemplate.convertAndSend("/topic/auction/" + playerId, liveBid);
            messagingTemplate.convertAndSend("/topic/auction-update", liveBid);
            messagingTemplate.convertAndSend("/topic/auction-start", liveBid);
            messagingTemplate.convertAndSend("/topic/auctions", getActiveAuctions());
            
            // Send initial countdown value
            messagingTemplate.convertAndSend("/topic/auction-countdown/" + playerId, 
                Map.of("timeRemaining", AUCTION_DURATION_SECONDS, "playerId", playerId, "isActive", true));
            messagingTemplate.convertAndSend("/topic/auction-countdown", 
                Map.of("timeRemaining", AUCTION_DURATION_SECONDS, "playerId", playerId, "isActive", true));
            
            return liveBid;
            
        } catch (Exception e) {
            throw new IllegalArgumentException("Error starting auction: " + e.getMessage());
        }
    }
    
    @Transactional
    public LiveBidDto placeBid(BidRequestDto bidRequest) {
        try {
            // Validate auction is active
            LiveBidDto currentAuction = activeAuctions.get(bidRequest.getPlayerId());
            if (currentAuction == null || !"active".equals(currentAuction.getAuctionStatus())) {
                throw new IllegalArgumentException("Auction is not active");
            }
            
            // Get team profile
            TeamProfile teamProfile = teamProfileRepository.findByTeamId(bidRequest.getTeamId())
                    .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            
            // Check if team has reached max player limit (25)
            if (teamProfile.getPlayerCount() >= 25) {
                throw new IllegalArgumentException("Team has reached maximum player limit");
            }
            
            // Get temporary purse reductions for this team
            Map<Integer, BigDecimal> teamReductions = tempTeamPurseReductions.getOrDefault(bidRequest.getPlayerId(), new ConcurrentHashMap<>());
            BigDecimal currentReduction = teamReductions.getOrDefault(bidRequest.getTeamId(), BigDecimal.ZERO);
            
            // Calculate available purse (actual purse minus temporary reductions)
            double availablePurse = teamProfile.getPurse() - currentReduction.doubleValue();
            
            // Validate team has enough purse
            if (availablePurse < bidRequest.getBidAmount().doubleValue()) {
                throw new IllegalArgumentException("Team does not have enough purse balance");
            }
            
            // Validate bid is higher than current highest
            if (bidRequest.getBidAmount().compareTo(currentAuction.getHighestBid()) <= 0) {
                throw new IllegalArgumentException("Bid must be higher than current highest bid");
            }
            
            // If there was a previous highest bidder, release their temporary reduction
            if (currentAuction.getTeamId() != null) {
                Map<Integer, BigDecimal> prevTeamReductions = tempTeamPurseReductions.get(bidRequest.getPlayerId());
                prevTeamReductions.remove(currentAuction.getTeamId());
            }
            
            // Update auction with new bid
            Account teamAccount = authRepository.findById(bidRequest.getTeamId())
                    .orElseThrow(() -> new IllegalArgumentException("Team account not found"));
            
            currentAuction.setTeamId(bidRequest.getTeamId());
            currentAuction.setTeamName(teamAccount.getName());
            currentAuction.setCurrentBid(bidRequest.getBidAmount());
            currentAuction.setHighestBid(bidRequest.getBidAmount());
            currentAuction.setHighestBidder(teamAccount.getName());
            currentAuction.setBidTime(LocalDateTime.now());
            
            // Apply temporary purse reduction for this team
            teamReductions.put(bidRequest.getTeamId(), bidRequest.getBidAmount());
            tempTeamPurseReductions.put(bidRequest.getPlayerId(), teamReductions);
            
            // Reset timer
            resetAuctionTimer(bidRequest.getPlayerId());
            
            // Broadcast new bid to all connected clients
            messagingTemplate.convertAndSend("/topic/auction/" + bidRequest.getPlayerId(), currentAuction);
            messagingTemplate.convertAndSend("/topic/auction-update", currentAuction);
            messagingTemplate.convertAndSend("/topic/auctions", getActiveAuctions());
            
            return currentAuction;
            
        } catch (Exception e) {
            throw new IllegalArgumentException("Error placing bid: " + e.getMessage());
        }
    }
    
    private void startAuctionTimer(Integer playerId) {
        // Cancel any existing timer for this player
        ScheduledFuture<?> existingTimer = timerTasks.get(playerId);
        if (existingTimer != null && !existingTimer.isDone()) {
            existingTimer.cancel(false);
        }
        
        // Set initial time
        auctionTimers.put(playerId, AUCTION_DURATION_SECONDS);
        
        // Schedule a new timer task
        ScheduledFuture<?> timerTask = scheduler.scheduleAtFixedRate(() -> {
            try {
                Long timeRemaining = auctionTimers.get(playerId);
                if (timeRemaining != null && timeRemaining > 0) {
                    // Decrement time
                    Long newTimeRemaining = timeRemaining - 1;
                    auctionTimers.put(playerId, newTimeRemaining);
                    
                    // Update auction object
                    LiveBidDto auction = activeAuctions.get(playerId);
                    if (auction != null) {
                        auction.setTimeRemaining(newTimeRemaining);
                        
                        // Broadcast updated time to all clients
                        messagingTemplate.convertAndSend("/topic/auction/" + playerId, auction);
                        messagingTemplate.convertAndSend("/topic/auction-update", auction);
                        
                        // Send countdown updates for the entire duration
                        messagingTemplate.convertAndSend("/topic/auction-countdown/" + playerId, 
                            Map.of("timeRemaining", newTimeRemaining, "playerId", playerId, "isActive", true));
                        messagingTemplate.convertAndSend("/topic/auction-countdown", 
                            Map.of("timeRemaining", newTimeRemaining, "playerId", playerId, "isActive", true));
                    }
                } else {
                    // Time's up - end the auction
                    endAuction(playerId);
                    
                    // Cancel this timer task
                    ScheduledFuture<?> currentTask = timerTasks.get(playerId);
                    if (currentTask != null) {
                        currentTask.cancel(false);
                        timerTasks.remove(playerId);
                    }
                }
            } catch (Exception e) {
                // Log error but don't stop the timer
                System.err.println("Error in auction timer for player " + playerId + ": " + e.getMessage());
            }
        }, 0, 1, TimeUnit.SECONDS);
        
        // Store the timer task reference
        timerTasks.put(playerId, timerTask);
    }
    
    private void resetAuctionTimer(Integer playerId) {
        // Reset to full duration
        auctionTimers.put(playerId, AUCTION_DURATION_SECONDS);
        
        // Notify clients about timer reset
        messagingTemplate.convertAndSend("/topic/auction-reset/" + playerId, 
            Map.of("timeRemaining", AUCTION_DURATION_SECONDS, "playerId", playerId));
    }
    
    public void resetTimer(Integer playerId) {
        // This method is called from WebSocketController
        resetAuctionTimer(playerId);
    }
    
    @Transactional
    private void endAuction(Integer playerId) {
        LiveBidDto auction = activeAuctions.get(playerId);
        if (auction != null && "active".equals(auction.getAuctionStatus())) {
            try {
                // Get player profile
                PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(playerId)
                        .orElseThrow(() -> new IllegalArgumentException("Player not found"));
                
                // Update auction status
                auction.setAuctionStatus("ended");
                auction.setTimeRemaining(0L);
                
                // Create auction record if there was a winning bid
                if (auction.getHighestBidder() != null) {
                    // Create auction history record
                    Auction auctionRecord = new Auction();
                    auctionRecord.setPlayerId(playerId);
                    auctionRecord.setTeamId(auction.getTeamId());
                    auctionRecord.setFinalPrice(auction.getHighestBid());
                    auctionRepository.save(auctionRecord);
                    
                    // Update team purse and player count
                    TeamProfile teamProfile = teamProfileRepository.findByTeamId(auction.getTeamId())
                            .orElseThrow(() -> new IllegalArgumentException("Team not found"));
                    
                    // Permanently reduce team's purse
                    teamProfile.setPurse(teamProfile.getPurse() - auction.getHighestBid().doubleValue());
                    teamProfile.setPlayerCount(teamProfile.getPlayerCount() + 1);
                    teamProfileRepository.save(teamProfile);
                    
                    // Update player status to "sold"
                    playerProfile.setStatus("sold");
                    auction.setAuctionStatus("sold");
                    
                    // Broadcast auction result to all clients
                    messagingTemplate.convertAndSend("/topic/auction-result/" + playerId, 
                        Map.of("result", "sold", 
                              "teamName", auction.getTeamName(), 
                              "finalPrice", auction.getHighestBid(),
                              "playerName", auction.getPlayerName()));
                } else {
                    // No bids were placed, player remains unsold
                    playerProfile.setStatus("unsold");
                    auction.setAuctionStatus("unsold");
                    
                    // Broadcast auction result
                    messagingTemplate.convertAndSend("/topic/auction-result/" + playerId, 
                        Map.of("result", "unsold", 
                              "playerName", auction.getPlayerName()));
                }
                
                // Save player profile changes
                playerProfileRepository.save(playerProfile);
                
                // Release all temporary purse reductions for this auction
                tempTeamPurseReductions.remove(playerId);
                
                // Broadcast auction end to all clients
                messagingTemplate.convertAndSend("/topic/auction/" + playerId, auction);
                messagingTemplate.convertAndSend("/topic/auction-update", auction);
                messagingTemplate.convertAndSend("/topic/auction-stop", auction);
                messagingTemplate.convertAndSend("/topic/auctions", getActiveAuctions());
                
                // Remove from active auctions and timers
                activeAuctions.remove(playerId);
                auctionTimers.remove(playerId);
                
                // Cancel and remove any timer tasks
                ScheduledFuture<?> timerTask = timerTasks.get(playerId);
                if (timerTask != null) {
                    timerTask.cancel(false);
                    timerTasks.remove(playerId);
                }
            } catch (Exception e) {
                System.err.println("Error ending auction for player " + playerId + ": " + e.getMessage());
                // Still try to clean up resources
                activeAuctions.remove(playerId);
                auctionTimers.remove(playerId);
                tempTeamPurseReductions.remove(playerId);
                timerTasks.remove(playerId);
            }
        }
    }
    
    public Map<String, Object> getActiveAuctions() {
        Map<String, Object> response = new HashMap<>();
        response.put("activeAuctions", activeAuctions.values());
        response.put("count", activeAuctions.size());
        return response;
    }
    
    public LiveBidDto getAuctionStatus(Integer playerId) {
        return activeAuctions.get(playerId);
    }
    
    public void stopAuction(Integer playerId) {
        endAuction(playerId);
    }
    
    /**
     * Get auction history for all completed auctions
     */
    public List<AuctionHistoryDto> getAuctionHistory() {
        List<Auction> auctions = auctionRepository.findAllOrderByTimestampDesc();
        System.out.println("Total auctions found: " + auctions.size());
        List<AuctionHistoryDto> dtos = convertToAuctionHistoryDtos(auctions);
        System.out.println("Converted DTOs: " + dtos.size());
        return dtos;
    }
    
    /**
     * Get auction history for a specific team
     */
    public List<AuctionHistoryDto> getTeamAuctionHistory(Integer teamId) {
        List<Auction> auctions = auctionRepository.findByTeamIdOrderByTimestampDesc(teamId);
        return convertToAuctionHistoryDtos(auctions);
    }
    
    /**
     * Get auction history for a specific player
     */
    public List<AuctionHistoryDto> getPlayerAuctionHistory(Integer playerId) {
        List<Auction> auctions = auctionRepository.findByPlayerIdOrderByTimestampDesc(playerId);
        return convertToAuctionHistoryDtos(auctions);
    }
    
    /**
     * Helper method to convert Auction entities to DTOs with player and team names
     */
    private List<AuctionHistoryDto> convertToAuctionHistoryDtos(List<Auction> auctions) {
        return auctions.stream().map(auction -> {
            AuctionHistoryDto dto = new AuctionHistoryDto();
            dto.setAuctionId(auction.getAuctionId());
            dto.setPlayerId(auction.getPlayerId());
            dto.setTeamId(auction.getTeamId());
            dto.setFinalPrice(auction.getFinalPrice());
            dto.setTimestamp(auction.getTimestamp());
            
            System.out.println("Processing auction: " + auction.getAuctionId() + 
                             ", Player: " + auction.getPlayerId() + 
                             ", Team: " + auction.getTeamId() + 
                             ", Price: " + auction.getFinalPrice());
            
            // Get player name
            authRepository.findById(auction.getPlayerId()).ifPresent(player -> {
                dto.setPlayerName(player.getName());
                System.out.println("Found player name: " + player.getName());
            });
            
            // Get team name
            authRepository.findById(auction.getTeamId()).ifPresent(team -> {
                dto.setTeamName(team.getName());
                System.out.println("Found team name: " + team.getName());
            });
            
            // Get player role
            playerProfileRepository.findByPlayerId(auction.getPlayerId()).ifPresent(profile -> {
                dto.setSportRole(profile.getSportRole());
                System.out.println("Found player role: " + profile.getSportRole());
            });
            
            return dto;
        }).collect(Collectors.toList());
    }
    
    /**
     * Get list of players eligible for auction (status = "accepted")
     */
    public List<PlayerProfile> getEligiblePlayers() {
        List<PlayerProfile> allPlayers = playerProfileRepository.findAll();
        System.out.println("All players found: " + allPlayers.size());
        
        for (PlayerProfile player : allPlayers) {
            System.out.println("Player ID: " + player.getPlayerId() + ", Status: " + player.getStatus());
        }
        
        List<PlayerProfile> acceptedPlayers = playerProfileRepository.findByStatus("accepted");
        System.out.println("Accepted players found: " + acceptedPlayers.size());
        
        // If no accepted players, return all players for testing
        if (acceptedPlayers.isEmpty()) {
            System.out.println("No accepted players found, returning all players for testing");
            return allPlayers;
        }
        
        return acceptedPlayers;
    }
}