package com.biddingapp.controllers;

import com.biddingapp.dto.AdminDashboardDto;
import com.biddingapp.dto.AuctionHistoryDto;
import com.biddingapp.dto.PlayerInfoDto;
import com.biddingapp.dto.TeamInfoDto;
import com.biddingapp.dto.UpdatePlayerStatusDto;
import com.biddingapp.models.Account; // Ensure this import is recognized
import com.biddingapp.models.PlayerProfile;
import com.biddingapp.models.TeamProfile;
import com.biddingapp.models.Auction;
import com.biddingapp.repositories.AuthRepository;
import com.biddingapp.repositories.PlayerProfileRepository;
import com.biddingapp.repositories.TeamProfileRepository;
import com.biddingapp.repositories.AuctionRepository;
import com.biddingapp.services.AuthService;
// Ensure Account class is properly in build path
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    
    @Autowired
    private AuthRepository authRepository;
    
    @Autowired
    private PlayerProfileRepository playerProfileRepository;
    
    @Autowired
    private TeamProfileRepository teamProfileRepository;
    
    @Autowired
    private AuctionRepository auctionRepository;
    
    @Autowired
    private AuthService authService;
    
    @GetMapping("/dashboard")
    public ResponseEntity<?> getAdminDashboard() {
        try {
            // Get all players
            List<PlayerProfile> allPlayers = playerProfileRepository.findAll();
            List<PlayerInfoDto> allPlayersDto = allPlayers.stream()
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
            
            // Get accepted players only
            List<PlayerInfoDto> acceptedPlayers = allPlayersDto.stream()
                    .filter(player -> "accepted".equals(player.getStatus()))
                    .collect(Collectors.toList());
            
            // Get all teams
            List<TeamProfile> allTeams = teamProfileRepository.findAll();
            List<TeamInfoDto> allTeamsDto = allTeams.stream()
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
            
            // Get auction history
            List<Auction> allAuctions = auctionRepository.findAllOrderByTimestampDesc();
            List<AuctionHistoryDto> auctionHistory = allAuctions.stream()
                    .map(auction -> {
                        Account playerAccount = authRepository.findById(auction.getPlayerId()).orElse(null);
                        Account teamAccount = authRepository.findById(auction.getTeamId()).orElse(null);
                        
                        // Get player profile to access sport role
                        PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(auction.getPlayerId()).orElse(null);
                        String sportRole = playerProfile != null ? playerProfile.getSportRole() : "Unknown";
                        
                        return new AuctionHistoryDto(
                            playerAccount != null ? playerAccount.getName() : "Unknown Player",
                            teamAccount != null ? teamAccount.getName() : "Unknown Team",
                            auction.getFinalPrice(),
                            auction.getTimestamp(),
                            sportRole
                        );
                    })
                    .collect(Collectors.toList());
            
            AdminDashboardDto dashboard = new AdminDashboardDto(
                allPlayersDto,
                acceptedPlayers,
                allTeamsDto,
                auctionHistory
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Admin dashboard retrieved successfully");
            response.put("status", "SUCCESS");
            response.put("dashboard", dashboard);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error retrieving admin dashboard: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PostMapping("/update-player-status")
    @Transactional
    public ResponseEntity<?> updatePlayerStatus(@Valid @RequestBody UpdatePlayerStatusDto dto) {
        try {
            PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(dto.getPlayerId())
                    .orElseThrow(() -> new IllegalArgumentException("Player not found"));
            
            playerProfile.setStatus(dto.getStatus());
            playerProfileRepository.save(playerProfile);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Player status updated successfully");
            response.put("status", "SUCCESS");
            response.put("playerId", dto.getPlayerId());
            response.put("newStatus", dto.getStatus());
            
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
    
    @GetMapping("/accepted-players")
    public ResponseEntity<?> getAcceptedPlayers() {
        List<PlayerProfile> acceptedProfiles = playerProfileRepository.findByStatus("accepted");
        
        List<PlayerInfoDto> players = acceptedProfiles.stream()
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
        response.put("message", "Accepted players retrieved successfully");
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

    // Delete player
    @DeleteMapping("/delete-player/{playerId}")
    @Transactional
    public ResponseEntity<?> deletePlayer(@PathVariable Integer playerId) {
        try {
            // Check if player exists
            PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(playerId)
                    .orElseThrow(() -> new IllegalArgumentException("Player not found"));
            
            // Delete player profile
            playerProfileRepository.deleteByPlayerId(playerId);
            
            // Delete player account
            authRepository.deleteById(playerId);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Player deleted successfully");
            response.put("status", "SUCCESS");
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to delete player: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }

    // Delete team
    @DeleteMapping("/delete-team/{teamId}")
    @Transactional
    public ResponseEntity<?> deleteTeam(@PathVariable Integer teamId) {
        try {
            // Check if team exists
            TeamProfile teamProfile = teamProfileRepository.findByTeamId(teamId)
                    .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            
            // Delete team profile
            teamProfileRepository.deleteByTeamId(teamId);
            
            // Delete team account
            authRepository.deleteById(teamId);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Team deleted successfully");
            response.put("status", "SUCCESS");
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to delete team: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }

    // Update player
    @PutMapping("/update-player/{playerId}")
    @Transactional
    public ResponseEntity<?> updatePlayer(@PathVariable Integer playerId, @RequestBody Map<String, Object> updates) {
        try {
            // Check if player exists
            PlayerProfile playerProfile = playerProfileRepository.findByPlayerId(playerId)
                    .orElseThrow(() -> new IllegalArgumentException("Player not found"));
            
            // Update player profile fields
            if (updates.containsKey("sportRole")) {
                playerProfile.setSportRole((String) updates.get("sportRole"));
            }
            if (updates.containsKey("basePrice")) {
                playerProfile.setBasePrice((Double) updates.get("basePrice"));
            }
            if (updates.containsKey("status")) {
                playerProfile.setStatus((String) updates.get("status"));
            }
            
            // Save updated profile
            playerProfileRepository.save(playerProfile);
            
            // Update account name if provided
            if (updates.containsKey("name")) {
                Account account = authRepository.findById(playerId).orElse(null);
                if (account != null) {
                    account.setName((String) updates.get("name"));
                    authRepository.save(account);
                }
            }
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Player updated successfully");
            response.put("status", "SUCCESS");
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to update player: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }

    // Update team
    @PutMapping("/update-team/{teamId}")
    @Transactional
    public ResponseEntity<?> updateTeam(@PathVariable Integer teamId, @RequestBody Map<String, Object> updates) {
        try {
            // Check if team exists
            TeamProfile teamProfile = teamProfileRepository.findByTeamId(teamId)
                    .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            
            // Update team profile fields
            if (updates.containsKey("purse")) {
                teamProfile.setPurse((Double) updates.get("purse"));
            }
            if (updates.containsKey("playerCount")) {
                teamProfile.setPlayerCount((Integer) updates.get("playerCount"));
            }
            
            // Save updated profile
            teamProfileRepository.save(teamProfile);
            
            // Update account name if provided
            if (updates.containsKey("name")) {
                Account account = authRepository.findById(teamId).orElse(null);
                if (account != null) {
                    account.setName((String) updates.get("name"));
                    authRepository.save(account);
                }
            }
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Team updated successfully");
            response.put("status", "SUCCESS");
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to update team: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }
}