package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.RevokedJwt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;

public interface RevokedJwtRepository extends JpaRepository<RevokedJwt, Long> {
    boolean existsByJti(String jti);

    void deleteByExpiresAtBefore(Instant expiry);
}
