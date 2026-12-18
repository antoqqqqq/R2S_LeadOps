package org.example.r2s_leadops.service;

import org.example.r2s_leadops.DTO.request.UpdateLeadScoreRulesRequest;
import org.example.r2s_leadops.DTO.response.LeadScoreRuleResponse;

import java.util.List;

public interface LeadScoringService {
    List<LeadScoreRuleResponse> updateRules(UpdateLeadScoreRulesRequest request);
}
