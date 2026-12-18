package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.LeadStatus;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LeadStatusRepository extends JpaRepository<LeadStatus, Integer> {
    Optional<LeadStatus> findByCode(LeadStage code);
}
