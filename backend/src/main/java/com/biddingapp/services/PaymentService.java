package com.biddingapp.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@Service
public class PaymentService {

    @Value("${razorpay.key.id:rzp_test_wz8rUYm8EZ9juV}")
    private String keyId;

    @Value("${razorpay.key.secret:CtEglkP9C0Z3mQ8ClXl0RGqb}")
    private String keySecret;

    public Map<String, Object> createOrder(Integer amount, String currency) {
        try {
            System.out.println("Creating order for amount: " + amount + " " + currency);
            
            // Create real Razorpay order
            RestTemplate restTemplate = new RestTemplate();
            String url = "https://api.razorpay.com/v1/orders";
            
            HttpHeaders headers = new HttpHeaders();
            headers.setBasicAuth(keyId, keySecret);
            headers.set("Content-Type", "application/json");
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("amount", amount);
            requestBody.put("currency", currency);
            requestBody.put("receipt", "receipt_" + System.currentTimeMillis());
            requestBody.put("notes", Map.of("description", "SportVerse Registration"));
            
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.POST, request, Map.class);
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> orderData = response.getBody();
                System.out.println("Razorpay order created successfully: " + orderData);
                return orderData;
            } else {
                throw new RuntimeException("Failed to create Razorpay order: " + response.getStatusCode());
            }
            
        } catch (Exception e) {
            System.err.println("Error creating order: " + e.getMessage());
            throw new RuntimeException("Failed to create order: " + e.getMessage());
        }
    }

    public boolean verifyPayment(String paymentId, String orderId, String signature) {
        try {
            System.out.println("Verifying payment - Payment ID: " + paymentId + ", Order ID: " + orderId);
            
            // Create the string to verify
            String data = orderId + "|" + paymentId;
            
            // Create HMAC SHA256 hash
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            String calculatedSignature = bytesToHex(hash);
            
            System.out.println("Calculated signature: " + calculatedSignature);
            System.out.println("Received signature: " + signature);
            
            // Compare signatures
            boolean isValid = calculatedSignature.equals(signature);
            System.out.println("Payment verification result: " + isValid);
            
            return isValid;
        } catch (Exception e) {
            System.err.println("Payment verification error: " + e.getMessage());
            return false;
        }
    }

    private String bytesToHex(byte[] bytes) {
        StringBuilder result = new StringBuilder();
        for (byte b : bytes) {
            result.append(String.format("%02x", b));
        }
        return result.toString();
    }

    public String getKeyId() {
        return keyId;
    }
}
