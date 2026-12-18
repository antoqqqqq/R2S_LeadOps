package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.LeadImportBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

public interface LeadImportBatchRepository extends JpaRepository<LeadImportBatch, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select batch from LeadImportBatch batch where batch.id = :id")
    java.util.Optional<LeadImportBatch> findByIdForUpdate(@Param("id") String id);
    void deleteByExpiresAtBefore(java.time.Instant now);
}
