package org.example.r2s_leadops.DTO.response;

import lombok.Builder;
import lombok.Getter;
import org.example.r2s_leadops.constant.enumarate.LeadStage;

@Getter
@Builder
public class LeadScoreRuleResponse {
    private Integer id;
    private String ruleCode;
    private String description;
    private Integer scoreChange;
    private LeadStage fixedStage;
}
