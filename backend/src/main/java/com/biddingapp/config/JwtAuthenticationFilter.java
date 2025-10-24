package com.biddingapp.config;

import com.biddingapp.security.CustomUserDetailsService;
import com.biddingapp.utils.JwtGenerator;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
// import org.springframework.security.core.userdetails.UserDetails; // Unused import
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtGenerator jwtGenerator;
    
    // Unused field
    // @Autowired
    // private CustomUserDetailsService userDetailsService;

    public JwtAuthenticationFilter(JwtGenerator jwtGenerator) {
        this.jwtGenerator = jwtGenerator;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        String token = getJWTFromRequest(request);
        System.out.println("JWT Filter - Processing request: " + request.getRequestURI());
        System.out.println("JWT Filter - Token present: " + (token != null));
        
        if(StringUtils.hasText(token) && jwtGenerator.validateToken(token)) {
            try {
                Claims claims = jwtGenerator.parseToken(token);
                String email = claims.get("email", String.class);
                String role = claims.get("role", String.class);
                
                System.out.println("JWT Filter - Email from token: " + email);
                System.out.println("JWT Filter - Role from token: " + role);
                
                // Handle admin authentication
                if ("admin".equals(email) && "Admin".equals(role)) {
                    // Create admin authentication without database lookup
                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        email, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN"))
                    );
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    System.out.println("JWT Filter - Set admin authentication for: " + email);
                } else {
                    // Handle regular user authentication - create authentication directly from JWT claims
                    // Map the role from JWT to Spring Security role format
                    String springRole = "ROLE_" + role.toUpperCase();
                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        email, null, Collections.singletonList(new SimpleGrantedAuthority(springRole))
                    );
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    System.out.println("JWT Filter - Set user authentication for: " + email + " with role: " + springRole);
                }
            } catch (Exception e) {
                System.out.println("JWT Filter - Error setting authentication: " + e.getMessage());
                logger.error("Could not set user authentication in security context", e);
            }
        } else {
            System.out.println("JWT Filter - No valid token found");
        }
        filterChain.doFilter(request, response);
    }

    private String getJWTFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if(StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}