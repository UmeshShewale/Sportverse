package com.biddingapp.controllers;

import com.biddingapp.dto.PlayerDashboardDto;
import com.biddingapp.dto.AuctionHistoryDto;
import com.biddingapp.dto.PlayerInfoDto;
import com.biddingapp.dto.TeamInfoDto;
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
@RequestMapping("/api/player")
public class PlayerController {
    
    @Autowired
    private AuthRepository authRepository;
    
    @Autowired
    private PlayerProfileRepository playerProfileRepository;
    
    @Autowired
    private TeamProfileRepository teamProfileRepository;
    
    @Autowired
    private AuctionRepository auctionRepository;
    
    @GetMapping("/dashboard")
    public ResponseEntity<?> getPlayerDashboard(@RequestParam Integer playerId) {
        try {
            // Get player account
            Account playerAccount = authRepository.findById(playerId)
                    .orElseThrow(() -> new IllegalArgumentException("Player not found"));
            
            // Get player profile
            PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(playerId)
                    .orElseThrow(() -> new IllegalArgumentException("Player profile not found"));
            
            // Get auction history for this player
            List<Auction> playerAuctions = auctionRepository.findByPlayerIdOrderByTimestampDesc(playerId);
            
            List<AuctionHistoryDto> auctionHistory = playerAuctions.stream()
                    .map(auction -> {
                        Account teamAccount = authRepository.findById(auction.getTeamId()).orElse(null);
                        return new AuctionHistoryDto(
                            playerAccount.getName(),
                            teamAccount != null ? teamAccount.getName() : "Unknown Team",
                            auction.getFinalPrice(),
                            auction.getTimestamp()
                        );
                    })
                    .collect(Collectors.toList());
            
            PlayerDashboardDto dashboard = new PlayerDashboardDto(
                playerAccount.getName(),
                playerProfile.getSportRole(),
                playerProfile.getBasePrice(),
                playerProfile.getStatus(),
                auctionHistory
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Player dashboard retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("dashboard", dashboard);
            
            // Also include complete profile information
            Map<String, Object> profile = new HashMap<>();
            profile.put("playerId", playerProfile.getPlayerId());
            profile.put("name", playerAccount.getName());
            profile.put("email", playerAccount.getEmail());
            profile.put("sportRole", playerProfile.getSportRole());
            profile.put("basePrice", playerProfile.getBasePrice());
            profile.put("status", playerProfile.getStatus());
            profile.put("experience", playerProfile.getExperience());
            profile.put("achievements", playerProfile.getAchievements());
            response.put("profile", profile);
            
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
        
        List<TeamInfoDto> teams = allProfiles.stream()
                .map(profile -> {
                    Account account = authRepository.findById(profile.getTeamId()).orElse(null);
                    return new TeamInfoDto(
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

    @GetMapping("/auction-history")
    public ResponseEntity<?> getAuctionHistory() {
        List<Auction> allAuctions = auctionRepository.findAllOrderByTimestampDesc();
        
        List<AuctionHistoryDto> auctionHistory = allAuctions.stream()
                .map(auction -> {
                    Account playerAccount = authRepository.findById(auction.getPlayerId()).orElse(null);
                    Account teamAccount = authRepository.findById(auction.getTeamId()).orElse(null);
                    return new AuctionHistoryDto(
                        playerAccount != null ? playerAccount.getName() : "Unknown Player",
                        teamAccount != null ? teamAccount.getName() : "Unknown Team",
                        auction.getFinalPrice(),
                        auction.getTimestamp()
                    );
                })
                .collect(Collectors.toList());
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Auction history retrieved successfully");
        response.put("status", "SUCCESS");
        response.put("auctionHistory", auctionHistory);
        response.put("count", auctionHistory.size());
        
        return ResponseEntity.ok(response);
    }

    // Update player's own profile
    @PutMapping("/update-profile")
    @Transactional
    public ResponseEntity<?> updatePlayerProfile(@RequestBody Map<String, Object> updates) {
        try {
            // Get current user from security context
            String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            Account currentAccount = authRepository.findByEmail(currentUserEmail)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            
            // Find player profile
            PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(currentAccount.getAccountId())
                    .orElseThrow(() -> new IllegalArgumentException("Player profile not found"));
            
            // Update allowed fields only (status is read-only, managed by admin)
            if (updates.containsKey("sportRole")) {
                playerProfile.setSportRole((String) updates.get("sportRole"));
            }
            if (updates.containsKey("experience")) {
                playerProfile.setExperience((String) updates.get("experience"));
            }
            if (updates.containsKey("achievements")) {
                playerProfile.setAchievements((String) updates.get("achievements"));
            }
            // Base price and status are read-only and managed by admin only
            
            // Save updated profile
            playerProfileRepository.save(playerProfile);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Player profile updated successfully");
            response.put("status", "SUCCESS");
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to update player profile: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }

    // Fix player names endpoint
    @PostMapping("/fix-names")
    public ResponseEntity<?> fixPlayerNames() {
        try {
            String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            System.out.println("Fix Names - Current user email: " + currentUserEmail);
            
            Account currentAccount = authRepository.findByEmail(currentUserEmail).orElse(null);
            if (currentAccount != null) {
                System.out.println("Fix Names - Account found: " + currentAccount.getName() + " (ID: " + currentAccount.getAccountId() + ")");
                
                // Check if name is empty or null
                if (currentAccount.getName() == null || currentAccount.getName().trim().isEmpty()) {
                    System.out.println("Fix Names - Name is empty, updating with email prefix");
                    String emailPrefix = currentUserEmail.split("@")[0];
                    currentAccount.setName(emailPrefix);
                    authRepository.save(currentAccount);
                    System.out.println("Fix Names - Updated name to: " + emailPrefix);
                }
                
                Map<String, Object> fixInfo = new HashMap<>();
                fixInfo.put("accountId", currentAccount.getAccountId());
                fixInfo.put("name", currentAccount.getName());
                fixInfo.put("email", currentAccount.getEmail());
                
                Map<String, Object> response = new HashMap<>();
                response.put("status", "SUCCESS");
                response.put("message", "Player name fixed successfully");
                response.put("fixInfo", fixInfo);
                return ResponseEntity.ok(response);
            } else {
                System.out.println("Fix Names - No account found for email: " + currentUserEmail);
                Map<String, Object> response = new HashMap<>();
                response.put("status", "ERROR");
                response.put("message", "No account found for email: " + currentUserEmail);
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            System.out.println("Fix Names - Error: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> response = new HashMap<>();
            response.put("status", "ERROR");
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    // Database check endpoint
    @GetMapping("/db-check")
    public ResponseEntity<?> checkDatabase() {
        try {
            String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            System.out.println("DB Check - Current user email: " + currentUserEmail);
            
            Account currentAccount = authRepository.findByEmail(currentUserEmail).orElse(null);
            if (currentAccount != null) {
                System.out.println("DB Check - Account found: " + currentAccount.getName() + " (ID: " + currentAccount.getAccountId() + ")");
                
                PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(currentAccount.getAccountId()).orElse(null);
                if (playerProfile != null) {
                    System.out.println("DB Check - Player profile found for ID: " + playerProfile.getPlayerId());
                } else {
                    System.out.println("DB Check - No player profile found for ID: " + currentAccount.getAccountId());
                }
                
                // Check all accounts to see if there are any with empty names
                List<Account> allAccounts = authRepository.findAll();
                System.out.println("DB Check - Total accounts in database: " + allAccounts.size());
                for (Account acc : allAccounts) {
                    System.out.println("DB Check - Account: " + acc.getEmail() + " | Name: '" + acc.getName() + "' | Role: " + acc.getRole());
                }
                
                Map<String, Object> dbInfo = new HashMap<>();
                dbInfo.put("currentAccount", currentAccount != null ? currentAccount.getName() : "null");
                dbInfo.put("currentAccountId", currentAccount != null ? currentAccount.getAccountId() : "null");
                dbInfo.put("hasProfile", playerProfile != null);
                dbInfo.put("totalAccounts", allAccounts.size());
                
                Map<String, Object> response = new HashMap<>();
                response.put("status", "SUCCESS");
                response.put("dbInfo", dbInfo);
                return ResponseEntity.ok(response);
            } else {
                System.out.println("DB Check - No account found for email: " + currentUserEmail);
                Map<String, Object> response = new HashMap<>();
                response.put("status", "ERROR");
                response.put("message", "No account found for email: " + currentUserEmail);
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            System.out.println("DB Check - Error: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> response = new HashMap<>();
            response.put("status", "ERROR");
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    // Debug endpoint to test authentication
    @GetMapping("/debug")
    public ResponseEntity<?> debugAuth() {
        try {
            String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            System.out.println("Debug - Current user email: " + currentUserEmail);
            
            Account currentAccount = authRepository.findByEmail(currentUserEmail).orElse(null);
            if (currentAccount != null) {
                System.out.println("Debug - Found account: " + currentAccount.getName() + " (ID: " + currentAccount.getAccountId() + ")");
                
                PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(currentAccount.getAccountId()).orElse(null);
                if (playerProfile != null) {
                    System.out.println("Debug - Found player profile for ID: " + playerProfile.getPlayerId());
                } else {
                    System.out.println("Debug - No player profile found for ID: " + currentAccount.getAccountId());
                }
                
                Map<String, Object> debugInfo = new HashMap<>();
                debugInfo.put("email", currentAccount.getEmail());
                debugInfo.put("name", currentAccount.getName());
                debugInfo.put("accountId", currentAccount.getAccountId());
                debugInfo.put("role", currentAccount.getRole());
                debugInfo.put("hasProfile", playerProfile != null);
                
                Map<String, Object> response = new HashMap<>();
                response.put("status", "SUCCESS");
                response.put("debug", debugInfo);
                return ResponseEntity.ok(response);
            } else {
                System.out.println("Debug - No account found for email: " + currentUserEmail);
                Map<String, Object> response = new HashMap<>();
                response.put("status", "ERROR");
                response.put("message", "No account found for email: " + currentUserEmail);
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            System.out.println("Debug - Error: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> response = new HashMap<>();
            response.put("status", "ERROR");
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    // Get player's own profile
    @GetMapping("/my-profile")
    public ResponseEntity<?> getPlayerProfile() {
        try {
            // Get current user from security context
            String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            System.out.println("Current user email from security context: " + currentUserEmail);
            
            Account currentAccount = authRepository.findByEmail(currentUserEmail)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            
            System.out.println("Found account: " + currentAccount.getName() + " (ID: " + currentAccount.getAccountId() + ")");
            
            // Find player profile
            PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(currentAccount.getAccountId())
                    .orElseThrow(() -> new IllegalArgumentException("Player profile not found"));
            
            System.out.println("Found player profile for ID: " + playerProfile.getPlayerId());
            
            Map<String, Object> profile = new HashMap<>();
            profile.put("playerId", playerProfile.getPlayerId());
            profile.put("name", currentAccount.getName());
            profile.put("email", currentAccount.getEmail());
            profile.put("sportRole", playerProfile.getSportRole());
            profile.put("basePrice", playerProfile.getBasePrice());
            profile.put("status", playerProfile.getStatus());
            profile.put("experience", playerProfile.getExperience());
            profile.put("achievements", playerProfile.getAchievements());
            
            System.out.println("Profile data being returned: " + profile);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Player profile retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("profile", profile);
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            System.out.println("Error in getPlayerProfile: " + e.getMessage());
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            System.out.println("Unexpected error in getPlayerProfile: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to retrieve player profile: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }
}