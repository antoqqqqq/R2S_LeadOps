package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.IntegrationConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

public interface IntegrationConfigRepository extends JpaRepository<IntegrationConfig, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select config from IntegrationConfig config where config.channel = :channel")
    java.util.Optional<IntegrationConfig> findByChannelForUpdate(@Param("channel") String channel);
}
