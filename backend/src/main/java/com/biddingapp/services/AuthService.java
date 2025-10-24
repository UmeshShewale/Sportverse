package com.biddingapp.services;

import com.biddingapp.dto.AdminLoginDto;
import com.biddingapp.dto.LoginDto;
import com.biddingapp.dto.RegisterPlayerDto;
import com.biddingapp.dto.RegisterTeamDto;
import com.biddingapp.models.Account;
import com.biddingapp.models.PlayerProfile;
import com.biddingapp.models.TeamProfile;
import com.biddingapp.repositories.AuthRepository;
import com.biddingapp.repositories.PlayerProfileRepository;
import com.biddingapp.repositories.TeamProfileRepository;
import com.biddingapp.utils.JwtGenerator;
import com.biddingapp.utils.PasswordHasher;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {
    
    @Autowired
    private AuthRepository authRepository;
    
    @Autowired
    private PlayerProfileRepository playerProfileRepository;
    
    @Autowired
    private TeamProfileRepository teamProfileRepository;
    
    @Autowired
    private JwtGenerator jwtGenerator;
    
    @Value("${admin.username:admin}")
    private String adminUsername;
    
    @Value("${admin.password:admin123}")
    private String adminPassword;
    
    @Transactional
    public boolean registerPlayer(RegisterPlayerDto dto) {
        try {
            // Check if email already exists
            if (authRepository.existsByEmail(dto.getEmail())) {
                return false;
            }
            
            // Create account
            Account account = new Account();
            account.setName(dto.getName().trim());
            account.setEmail(dto.getEmail().toLowerCase().trim());
            account.setPasswordHash(PasswordHasher.hashPassword(dto.getPassword()));
            account.setRole("Player");
            
            Account savedAccount = authRepository.save(account);
            
            // Create player profile
            PlayerProfile playerProfile = new PlayerProfile();
            playerProfile.setPlayerId(savedAccount.getAccountId());
            playerProfile.setSportRole(dto.getSportRole());
            playerProfile.setBasePrice(10000000.00);
            playerProfile.setStatus("inprogress");
            playerProfile.setExperience(dto.getExperience() != null ? dto.getExperience().trim() : "");
            playerProfile.setAchievements(dto.getAchievements() != null ? dto.getAchievements().trim() : "");
            
            playerProfileRepository.save(playerProfile);
            
            return true;
        } catch (Exception e) {
            System.err.println("❌ Error while registering player: " + e.getMessage());
            return false;
        }
    }
    
    @Transactional
    public boolean registerTeam(RegisterTeamDto dto) {
        try {
            // Check if email already exists
            if (authRepository.existsByEmail(dto.getEmail())) {
                return false;
            }
            
            // Check if team name already exists
            if (authRepository.existsByName(dto.getName().trim())) {
                return false;
            }
            
            // Create account
            Account account = new Account();
            account.setName(dto.getName().trim());
            account.setEmail(dto.getEmail().toLowerCase().trim());
            account.setPasswordHash(PasswordHasher.hashPassword(dto.getPassword()));
            account.setRole("Team");
            
            Account savedAccount = authRepository.save(account);
            
            // Create team profile
            TeamProfile teamProfile = new TeamProfile();
            teamProfile.setTeamId(savedAccount.getAccountId());
            teamProfile.setPurse(1000000000.00);
            teamProfile.setPlayerCount(0);
            
            teamProfileRepository.save(teamProfile);
            
            return true;
        } catch (Exception e) {
            System.err.println("❌ Error while registering team: " + e.getMessage());
            return false;
        }
    }
    
    public String login(LoginDto dto) {
        Optional<Account> accountOpt = authRepository.findByEmail(dto.getEmail().toLowerCase().trim());
        
        if (accountOpt.isPresent()) {
            Account account = accountOpt.get();
            String storedHash = account.getPasswordHash();
            
            if (storedHash.equals(PasswordHasher.hashPassword(dto.getPassword()))) {
                return jwtGenerator.generateToken(
                    account.getAccountId(),
                    account.getEmail(),
                    account.getRole()
                );
            }
        }
        
        return null;
    }
    
    public String adminLogin(AdminLoginDto dto) {
        if (dto.getUsername().equals(adminUsername) && dto.getPassword().equals(adminPassword)) {
            return jwtGenerator.generateToken(0, "admin", "Admin");
        }
        return null;
    }
    
    public boolean existsByEmail(String email) {
        return authRepository.existsByEmail(email);
    }
    
    public boolean existsByName(String name) {
        return authRepository.existsByName(name);
    }
}