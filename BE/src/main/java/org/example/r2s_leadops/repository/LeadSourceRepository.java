package org.example.r2s_leadops.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.example.r2s_leadops.entity.LeadSource;
import org.example.r2s_leadops.constant.enumarate.LeadSourceEnum;
import java.util.Optional;

public interface LeadSourceRepository extends JpaRepository<LeadSource, Integer> {
    Optional<LeadSource> findByCode(LeadSourceEnum code);
}
