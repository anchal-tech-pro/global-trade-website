
package com.globaltrade.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey key;

    public JwtService(
            @Value("${app.jwt.secret}") String secret) {

        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                "JWT secret is missing!"
            );
        }

        try {
            byte[] keyBytes = Base64.getDecoder().decode(secret);

            if (keyBytes.length < 32) {
                throw new IllegalStateException(
                    "JWT secret must contain at least 32 bytes!"
                );
            }

            this.key = Keys.hmacShaKeyFor(keyBytes);

        } catch (IllegalArgumentException exception) {
            throw new IllegalStateException(
                "JWT secret must be valid Base64!",
                exception
            );
        }
    }

    public String generateToken(String email, String role) {

        long currentTime = System.currentTimeMillis();

        return Jwts.builder()
                .subject(email)
                .claim("role", role)
                .issuedAt(new Date(currentTime))
                .expiration(new Date(currentTime + 86400000))
                .signWith(key)
                .compact();
    }

    public String generateToken(String email) {
        return generateToken(email, "CUSTOMER");
    }

    public String extractEmail(String token) {
        return extractAllClaims(token).getSubject();
    }

    public String extractRole(String token) {

        String role = extractAllClaims(token)
                .get("role", String.class);

        if (!"ADMIN".equals(role) && !"CUSTOMER".equals(role)) {
            throw new IllegalArgumentException("Invalid JWT role!");
        }

        return role;
    }

    public boolean isTokenValid(String token, String email) {

        try {
            Claims claims = extractAllClaims(token);

            return email.equals(claims.getSubject())
                    && claims.getExpiration().after(new Date());

        } catch (Exception exception) {
            return false;
        }
    }

    private Claims extractAllClaims(String token) {

        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
