package com.biddingapp.controllers;

import com.biddingapp.dto.TeamDashboardDto;
import com.biddingapp.dto.AuctionHistoryDto;
import com.biddingapp.dto.PlayerInfoDto;
import com.biddingapp.models.Account;
import com.biddingapp.models.PlayerProfile;
import com.biddingapp.models.TeamProfile;
import com.biddingapp.models.Auction;
import com.biddingapp.repositories.AuthRepository;
import com.biddingapp.repositories.PlayerProfileRepository;
import com.biddingapp.repositories.TeamProfileRepository;
import com.biddingapp.repositories.AuctionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;

@RestController
@RequestMapping("/api/team")
public class TeamController {
    
    @Autowired
    private AuthRepository authRepository;
    
    @Autowired
    private PlayerProfileRepository playerProfileRepository;
    
    @Autowired
    private TeamProfileRepository teamProfileRepository;
    
    @Autowired
    private AuctionRepository auctionRepository;
    
    @GetMapping("/dashboard")
    public ResponseEntity<?> getTeamDashboard(@RequestParam Integer teamId) {
        try {
            // Get team account
            Account teamAccount = authRepository.findById(teamId)
                    .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            
            // Get team profile
            TeamProfile teamProfile = teamProfileRepository.findByTeamId(teamId)
                    .orElseThrow(() -> new IllegalArgumentException("Team profile not found"));
            
            // Get accepted players (available for bidding)
            List<PlayerProfile> acceptedPlayers = playerProfileRepository.findByStatus("accepted");
            
            List<PlayerInfoDto> availablePlayers = acceptedPlayers.stream()
                    .map(profile -> {
                        Account playerAccount = authRepository.findById(profile.getPlayerId()).orElse(null);
                        return new PlayerInfoDto(
                            profile.getPlayerId(),
                            playerAccount != null ? playerAccount.getName() : "Unknown Player",
                            profile.getSportRole(),
                            profile.getBasePrice(),
                            profile.getStatus(),
                            profile.getExperience(),
                            profile.getAchievements()
                        );
                    })
                    .collect(Collectors.toList());
            
            // Get auction history
            List<Auction> allAuctions = auctionRepository.findAllOrderByTimestampDesc();
            
            List<AuctionHistoryDto> auctionHistory = allAuctions.stream()
                    .map(auction -> {
                        Account playerAccount = authRepository.findById(auction.getPlayerId()).orElse(null);
                        Account winningTeamAccount = authRepository.findById(auction.getTeamId()).orElse(null);
                        return new AuctionHistoryDto(
                            playerAccount != null ? playerAccount.getName() : "Unknown Player",
                            winningTeamAccount != null ? winningTeamAccount.getName() : "Unknown Team",
                            auction.getFinalPrice(),
                            auction.getTimestamp()
                        );
                    })
                    .collect(Collectors.toList());
            
            TeamDashboardDto dashboard = new TeamDashboardDto(
                teamAccount.getName(),
                teamProfile.getPurse(),
                teamProfile.getPlayerCount(),
                availablePlayers,
                auctionHistory
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Team dashboard retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("dashboard", dashboard);
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/all-players")
    public ResponseEntity<?> getAllPlayers() {
        List<PlayerProfile> allProfiles = playerProfileRepository.findAll();
        
        List<PlayerInfoDto> players = allProfiles.stream()
                .map(profile -> {
                    Account account = authRepository.findById(profile.getPlayerId()).orElse(null);
                    return new PlayerInfoDto(
                        profile.getPlayerId(),
                        account != null ? account.getName() : "Unknown Player",
                        profile.getSportRole(),
                        profile.getBasePrice(),
                        profile.getStatus(),
                        profile.getExperience(),
                        profile.getAchievements()
                    );
                })
                .collect(Collectors.toList());
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "All players retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("players", players);
        response.put("count", players.size());
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/all-teams")
    public ResponseEntity<?> getAllTeams() {
        List<TeamProfile> allProfiles = teamProfileRepository.findAll();
        
        List<com.biddingapp.dto.TeamInfoDto> teams = allProfiles.stream()
                .map(profile -> {
                    Account account = authRepository.findById(profile.getTeamId()).orElse(null);
                    return new com.biddingapp.dto.TeamInfoDto(
                        profile.getTeamId(),
                        account != null ? account.getName() : "Unknown Team",
                        profile.getPurse(),
                        profile.getPlayerCount()
                    );
                })
                .collect(Collectors.toList());
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "All teams retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("teams", teams);
        response.put("count", teams.size());
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-players")
    public ResponseEntity<?> getTeamPlayers() {
        try {
            // Get current user from security context
            String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            Account currentAccount = authRepository.findByEmail(currentUserEmail)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            
            Integer teamId = currentAccount.getAccountId();
            System.out.println("Getting players for team ID: " + teamId);
            
            // Get all auctions where this specific team has won
            List<Auction> teamAuctions = auctionRepository.findByTeamIdOrderByTimestampDesc(teamId);
            System.out.println("Found " + teamAuctions.size() + " auctions for team " + teamId);
            
            List<PlayerInfoDto> teamPlayers = teamAuctions.stream()
                    .map(auction -> {
                        PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(auction.getPlayerId()).orElse(null);
                        Account playerAccount = authRepository.findById(auction.getPlayerId()).orElse(null);
                        
                        if (playerProfile != null && playerAccount != null) {
                            System.out.println("Processing player: " + playerAccount.getName() + " bought for " + auction.getFinalPrice());
                            return new PlayerInfoDto(
                                playerProfile.getPlayerId(),
                                playerAccount.getName(),
                                playerProfile.getSportRole(),
                                auction.getFinalPrice().doubleValue(), // Convert BigDecimal to Double
                                "sold", // Mark as sold/owned by team
                                playerProfile.getExperience(),
                                playerProfile.getAchievements()
                            );
                        }
                        return null;
                    })
                    .filter(player -> player != null)
                    .collect(Collectors.toList());
            
            System.out.println("Returning " + teamPlayers.size() + " players for team " + teamId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Team players retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("players", teamPlayers);
            response.put("count", teamPlayers.size());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Error getting team players: " + e.getMessage());
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to retrieve team players: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/purchased-players/{teamId}")
    public ResponseEntity<?> getTeamPurchasedPlayers(@PathVariable Integer teamId) {
        try {
            System.out.println("Getting purchased players for team ID: " + teamId);
            
            // Get all auctions where this specific team has won
            List<Auction> teamAuctions = auctionRepository.findByTeamIdOrderByTimestampDesc(teamId);
            System.out.println("Found " + teamAuctions.size() + " auctions for team " + teamId);
            
            List<PlayerInfoDto> purchasedPlayers = teamAuctions.stream()
                    .map(auction -> {
                        PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(auction.getPlayerId()).orElse(null);
                        Account playerAccount = authRepository.findById(auction.getPlayerId()).orElse(null);
                        
                        if (playerProfile != null && playerAccount != null) {
                            System.out.println("Processing purchased player: " + playerAccount.getName() + " bought for " + auction.getFinalPrice());
                            return new PlayerInfoDto(
                                playerProfile.getPlayerId(),
                                playerAccount.getName(),
                                playerProfile.getSportRole(),
                                auction.getFinalPrice().doubleValue(), // Convert BigDecimal to Double
                                "sold", // Mark as sold/owned by team
                                playerProfile.getExperience(),
                                playerProfile.getAchievements()
                            );
                        }
                        return null;
                    })
                    .filter(player -> player != null)
                    .collect(Collectors.toList());
            
            System.out.println("Returning " + purchasedPlayers.size() + " purchased players for team " + teamId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Team purchased players retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("players", purchasedPlayers);
            response.put("count", purchasedPlayers.size());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Error getting team purchased players: " + e.getMessage());
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to retrieve team purchased players: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/profile/{teamId}")
    public ResponseEntity<?> getTeamProfile(@PathVariable Integer teamId) {
        try {
            // Get team account
            Account teamAccount = authRepository.findById(teamId)
                    .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            
            // Get team profile
            TeamProfile teamProfile = teamProfileRepository.findByTeamId(teamId)
                    .orElseThrow(() -> new IllegalArgumentException("Team profile not found"));
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Team profile retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("data", Map.of(
                "teamId", teamId,
                "teamName", teamAccount.getName(),
                "purse", teamProfile.getPurse(),
                "playerCount", teamProfile.getPlayerCount(),
                "remainingPurse", teamProfile.getPurse()
            ));
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }

    // Update team's own profile
    @PutMapping("/update-profile")
    @Transactional
    public ResponseEntity<?> updateTeamProfile(@RequestBody Map<String, Object> updates) {
        try {
            // Get current user from security context
            String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            Account currentAccount = authRepository.findByEmail(currentUserEmail)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            
            // Find team profile
            TeamProfile teamProfile = teamProfileRepository.findByTeamId(currentAccount.getAccountId())
                    .orElseThrow(() -> new IllegalArgumentException("Team profile not found"));
            
            // Update allowed fields only (purse is read-only, managed by system)
            if (updates.containsKey("playerCount")) {
                teamProfile.setPlayerCount((Integer) updates.get("playerCount"));
            }
            // Purse field is read-only and managed by the system only
            
            // Save updated profile
            teamProfileRepository.save(teamProfile);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Team profile updated successfully");
            response.put("status", "SUCCESS");
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to update team profile: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }

    // Get team's own profile
    @GetMapping("/my-profile")
    public ResponseEntity<?> getTeamProfile() {
        try {
            // Get current user from security context
            String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            Account currentAccount = authRepository.findByEmail(currentUserEmail)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            
            // Find team profile
            TeamProfile teamProfile = teamProfileRepository.findByTeamId(currentAccount.getAccountId())
                    .orElseThrow(() -> new IllegalArgumentException("Team profile not found"));
            
            Map<String, Object> profile = new HashMap<>();
            profile.put("teamId", teamProfile.getTeamId());
            profile.put("name", currentAccount.getName());
            profile.put("email", currentAccount.getEmail());
            profile.put("purse", teamProfile.getPurse());
            profile.put("playerCount", teamProfile.getPlayerCount());
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Team profile retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("profile", profile);
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to retrieve team profile: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }
}