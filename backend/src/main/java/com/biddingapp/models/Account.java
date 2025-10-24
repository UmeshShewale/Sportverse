package com.biddingapp.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "Accounts")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Account {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "AccountID")
    private Integer accountId;
    
    @Column(name = "Name", nullable = false)
    private String name;
    
    @Column(name = "Email", nullable = false, unique = true)
    private String email;
    
    @Column(name = "PasswordHash", nullable = false)
    private String passwordHash;
    
    @Column(name = "Role", nullable = false)
    private String role;
}