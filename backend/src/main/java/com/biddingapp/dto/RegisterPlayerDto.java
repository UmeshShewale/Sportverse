package com.biddingapp.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterPlayerDto {
    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 50, message = "Name must be between 2 and 50 characters")
    @Pattern(regexp = "^[a-zA-Z\\s]+$", message = "Name can only contain letters and spaces")
    private String name;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    private String email;
    
    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters long")
    @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]+$", 
             message = "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character")
    private String password;
    
    @NotBlank(message = "Sport role is required")
    @Pattern(regexp = "^(Batsman|Bowler|Keeper|All Rounder)$", message = "Sport role must be Batsman, Bowler, Keeper, or All Rounder")
    private String sportRole; // Batsman, Bowler, Keeper, All Rounder
    
    @Size(max = 500, message = "Experience description cannot exceed 500 characters")
    private String experience; // Optional field for player experience
    
    @Size(max = 500, message = "Achievements description cannot exceed 500 characters")
    private String achievements; // Optional field for player achievements
}