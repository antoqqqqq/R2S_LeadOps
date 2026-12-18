package org.example.r2s_leadops.service.imp;

import org.example.r2s_leadops.DTO.request.UpdateLeadScoreRulesRequest;
import org.example.r2s_leadops.DTO.response.LeadScoreRuleResponse;
import org.example.r2s_leadops.entity.LeadScoreRule;
import org.example.r2s_leadops.repository.LeadScoreRuleRepository;
import org.example.r2s_leadops.service.LeadScoringService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class LeadScoringServiceImp implements LeadScoringService {
    private final LeadScoreRuleRepository repository;

    public LeadScoringServiceImp(LeadScoreRuleRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public List<LeadScoreRuleResponse> updateRules(UpdateLeadScoreRulesRequest request) {
        Set<Integer> ids = new HashSet<>();
        Set<String> codes = new HashSet<>();
        for (var item : request.rules()) {
            if (!ids.add(item.id())) {
                throw new IllegalArgumentException("Rule IDs must be unique");
            }
            if (!codes.add(item.ruleCode().trim())) {
                throw new IllegalArgumentException("Rule codes must be unique");
            }
        }

        List<LeadScoreRule> rules = repository.findAllById(ids);
        if (rules.size() != ids.size()) {
            throw new IllegalArgumentException("One or more scoring rules do not exist");
        }
        for (LeadScoreRule rule : rules) {
            var input = request.rules().stream()
                    .filter(item -> item.id().equals(rule.getId()))
                    .findFirst()
                    .orElseThrow();
            String code = input.ruleCode().trim().toUpperCase(java.util.Locale.ROOT);
            if (repository.existsByRuleCodeIgnoreCaseAndIdNot(code, rule.getId())) {
                throw new IllegalArgumentException("Rule code already exists: " + code);
            }
            rule.setRuleCode(code);
            rule.setScoreChange(input.scoreChange());
            rule.setFixedStage(input.fixedStage());
        }
        return repository.saveAll(rules).stream()
                .map(rule -> LeadScoreRuleResponse.builder()
                        .id(rule.getId())
                        .ruleCode(rule.getRuleCode())
                        .description(rule.getDescription())
                        .scoreChange(rule.getScoreChange())
                        .fixedStage(rule.getFixedStage())
                        .build())
                .toList();
    }
}
