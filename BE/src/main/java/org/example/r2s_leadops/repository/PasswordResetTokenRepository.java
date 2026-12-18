package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select token from PasswordResetToken token where token.tokenHash = :tokenHash and token.usedAt is null")
    Optional<PasswordResetToken> findActiveByTokenHashForUpdate(@Param("tokenHash") String tokenHash);
    void deleteByUser_IdAndUsedAtIsNull(Integer userId);
    void deleteByExpiresAtBefore(Instant now);
}
