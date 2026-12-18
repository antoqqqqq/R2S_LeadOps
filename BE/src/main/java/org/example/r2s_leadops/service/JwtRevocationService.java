package org.example.r2s_leadops.service;

import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.entity.RevokedJwt;
import org.example.r2s_leadops.repository.RevokedJwtRepository;
import org.example.r2s_leadops.service.imp.JwtServiceImp;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Date;

@Service
@RequiredArgsConstructor
public class JwtRevocationService {
    private final JwtServiceImp jwtService;
    private final RevokedJwtRepository revokedJwtRepository;

    @Transactional
    public void revoke(String token) {
        Claims claims = jwtService.parseAndValidate(token);
        String jti = claims.getId();
        if (jti == null || jti.isBlank()) {
            throw new IllegalArgumentException("Token does not contain a unique identifier");
        }
        if (revokedJwtRepository.existsByJti(jti)) {
            return;
        }

        Date expiration = claims.getExpiration();
        if (expiration == null) {
            throw new IllegalArgumentException("Token does not contain an expiration");
        }

        RevokedJwt revokedJwt = new RevokedJwt();
        revokedJwt.setJti(jti);
        revokedJwt.setExpiresAt(expiration.toInstant());
        revokedJwt.setRevokedAt(Instant.now());
        revokedJwtRepository.save(revokedJwt);
    }

    public boolean isRevoked(String token) {
        Claims claims = jwtService.parseAndValidate(token);
        String jti = claims.getId();
        return jti != null && !jti.isBlank() && revokedJwtRepository.existsByJti(jti);
    }

    @Scheduled(fixedDelay = 3600000)
    @Transactional
    public void deleteExpiredRevocations() {
        revokedJwtRepository.deleteByExpiresAtBefore(Instant.now());
    }
}
