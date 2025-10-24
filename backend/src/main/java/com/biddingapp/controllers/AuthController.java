package com.biddingapp.controllers;

import com.biddingapp.dto.AdminLoginDto;
import com.biddingapp.dto.LoginDto;
import com.biddingapp.dto.RegisterPlayerDto;
import com.biddingapp.dto.RegisterTeamDto;
import com.biddingapp.services.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    private AuthService authService;
    
    @PostMapping("/register-player")
    public ResponseEntity<?> registerPlayer(@Valid @RequestBody RegisterPlayerDto dto) {
        boolean success = authService.registerPlayer(dto);
        
        if (success) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Player registered successfully.");
            response.put("status", "SUCCESS");
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Registration failed. Email may already be in use.");
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }
    
    @PostMapping("/register-team")
    public ResponseEntity<?> registerTeam(@Valid @RequestBody RegisterTeamDto dto) {
        // Check if email already exists
        if (authService.existsByEmail(dto.getEmail())) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Registration failed. Email is already in use.");
            response.put("status", "ERROR");
            return ResponseEntity.status(400).body(response);
        }
        
        // Check if team name already exists
        if (authService.existsByName(dto.getName().trim())) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Registration failed. Team name '" + dto.getName().trim() + "' is already taken.");
            response.put("status", "ERROR");
            return ResponseEntity.status(400).body(response);
        }
        
        boolean success = authService.registerTeam(dto);
        
        if (success) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Team registered successfully.");
            response.put("status", "SUCCESS");
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Registration failed. Please try again.");
            response.put("status", "ERROR");
            return ResponseEntity.status(500).body(response);
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginDto dto) {
        String token = authService.login(dto);
        
        if (token == null) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Invalid credentials");
            response.put("status", "ERROR");
            return ResponseEntity.status(401).body(response);
        }
        
        Map<String, String> response = new HashMap<>();
        response.put("token", token);
        response.put("message", "Login successful");
        response.put("status", "SUCCESS");
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@Valid @RequestBody AdminLoginDto dto) {
        String token = authService.adminLogin(dto);
        
        if (token == null) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Invalid admin credentials");
            response.put("status", "ERROR");
            return ResponseEntity.status(401).body(response);
        }
        
        Map<String, String> response = new HashMap<>();
        response.put("token", token);
        response.put("message", "Admin login successful");
        response.put("status", "SUCCESS");
        return ResponseEntity.ok(response);
    }
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Validation failed");
        response.put("status", "ERROR");
        response.put("errors", errors);
        
        return ResponseEntity.badRequest().body(response);
    }
}