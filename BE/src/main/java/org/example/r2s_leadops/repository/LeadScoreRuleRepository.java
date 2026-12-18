package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.LeadScoreRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LeadScoreRuleRepository extends JpaRepository<LeadScoreRule, Integer> {
    Optional<LeadScoreRule> findByRuleCodeAndActiveTrue(String ruleCode);
    boolean existsByRuleCodeIgnoreCaseAndIdNot(String ruleCode, Integer id);
}
