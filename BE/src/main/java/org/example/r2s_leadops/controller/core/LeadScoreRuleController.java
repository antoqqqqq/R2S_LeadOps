package org.example.r2s_leadops.controller.core;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.request.UpdateLeadScoreRulesRequest;
import org.example.r2s_leadops.DTO.response.LeadScoreRuleResponse;
import org.example.r2s_leadops.repository.LeadScoreRuleRepository;
import org.example.r2s_leadops.service.LeadScoringService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/lead-score-rules")
@RequiredArgsConstructor
public class LeadScoreRuleController {
    private final LeadScoreRuleRepository scoreRuleRepository;
    private final LeadScoringService leadScoringService;

    @GetMapping
    public ResponseEntity<List<LeadScoreRuleResponse>> getActiveRules() {
        List<LeadScoreRuleResponse> rules = scoreRuleRepository.findAll().stream()
                .filter(rule -> Boolean.TRUE.equals(rule.getActive()))
                .filter(rule -> rule.getRuleCode().startsWith("ACTIVITY_"))
                .map(rule -> LeadScoreRuleResponse.builder()
                        .id(rule.getId())
                        .ruleCode(rule.getRuleCode())
                        .description(rule.getDescription())
                        .scoreChange(rule.getScoreChange())
                        .fixedStage(rule.getFixedStage())
                        .build())
                .toList();
        return ResponseEntity.ok(rules);
    }

    @PutMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public List<LeadScoreRuleResponse> updateRules(
            @Valid @RequestBody UpdateLeadScoreRulesRequest request) {
        return leadScoringService.updateRules(request);
    }
}
