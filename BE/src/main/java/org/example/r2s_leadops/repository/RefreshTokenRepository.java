package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;
import java.util.List;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select token from RefreshToken token where token.tokenHash = :tokenHash and token.revokedAt is null")
    Optional<RefreshToken> findActiveByTokenHashForUpdate(@Param("tokenHash") String tokenHash);
    void deleteByExpiresAtBefore(Instant now);
    void deleteByUser_Id(Integer userId);
    List<RefreshToken> findByUser_IdAndRevokedAtIsNull(Integer userId);
}
