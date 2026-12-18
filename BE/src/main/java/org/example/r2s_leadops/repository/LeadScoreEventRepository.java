package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.LeadScoreEvent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeadScoreEventRepository extends JpaRepository<LeadScoreEvent, Integer> {
    org.springframework.data.domain.Page<org.example.r2s_leadops.entity.LeadScoreEvent>
    findByOpportunity_Id(Integer opportunityId, org.springframework.data.domain.Pageable pageable);
}
