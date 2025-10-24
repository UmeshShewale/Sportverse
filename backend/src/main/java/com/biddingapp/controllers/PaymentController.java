package com.biddingapp.controllers;

import com.biddingapp.dto.RegisterPlayerDto;
import com.biddingapp.dto.RegisterTeamDto;
import com.biddingapp.services.AuthService;
import com.biddingapp.services.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://127.0.0.1:5173", "http://127.0.0.1:5174", "http://127.0.0.1:5175"})
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private AuthService authService;

    @GetMapping("/health")
    public ResponseEntity<?> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "SUCCESS");
        response.put("message", "Payment service is running");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("Received create order request: " + request);
            
            Integer amount = (Integer) request.get("amount");
            String currency = (String) request.getOrDefault("currency", "INR");

            System.out.println("Amount: " + amount + ", Currency: " + currency);

            Map<String, Object> orderData = paymentService.createOrder(amount, currency);

            Map<String, Object> response = new HashMap<>();
            response.put("status", "SUCCESS");
            response.put("message", "Order created successfully");
            response.put("data", orderData);

            System.out.println("Sending response: " + response);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Error creating order: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "ERROR");
            response.put("message", "Failed to create order: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("Received payment verification request: " + request);
            
            String paymentId = (String) request.get("razorpay_payment_id");
            String orderId = (String) request.get("razorpay_order_id");
            String signature = (String) request.get("razorpay_signature");
            
            @SuppressWarnings("unchecked")
            Map<String, Object> userData = (Map<String, Object>) request.get("userData");
            Boolean isPlayer = (Boolean) request.get("isPlayer");

            // Verify payment signature
            boolean isValid = paymentService.verifyPayment(paymentId, orderId, signature);
            
            if (!isValid) {
                Map<String, Object> response = new HashMap<>();
                response.put("status", "ERROR");
                response.put("message", "Payment verification failed");
                return ResponseEntity.badRequest().body(response);
            }

            // Register user after successful payment
            boolean registrationSuccess = false;
            if (isPlayer) {
                RegisterPlayerDto playerDto = new RegisterPlayerDto();
                playerDto.setName((String) userData.get("name"));
                playerDto.setEmail((String) userData.get("email"));
                playerDto.setPassword((String) userData.get("password"));
                playerDto.setSportRole((String) userData.get("sportRole"));
                playerDto.setExperience((String) userData.get("experience"));
                playerDto.setAchievements((String) userData.get("achievements"));
                
                registrationSuccess = authService.registerPlayer(playerDto);
            } else {
                RegisterTeamDto teamDto = new RegisterTeamDto();
                teamDto.setName((String) userData.get("name"));
                teamDto.setEmail((String) userData.get("email"));
                teamDto.setPassword((String) userData.get("password"));
                
                registrationSuccess = authService.registerTeam(teamDto);
            }

            if (registrationSuccess) {
                Map<String, Object> response = new HashMap<>();
                response.put("status", "SUCCESS");
                response.put("message", "Payment successful and registration completed");
                response.put("paymentId", paymentId);
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> response = new HashMap<>();
                response.put("status", "ERROR");
                response.put("message", "Payment successful but registration failed");
                return ResponseEntity.badRequest().body(response);
            }

        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("status", "ERROR");
            response.put("message", "Payment verification failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
