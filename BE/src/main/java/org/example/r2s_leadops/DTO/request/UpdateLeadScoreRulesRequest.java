package org.example.r2s_leadops.DTO.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.example.r2s_leadops.constant.enumarate.LeadStage;

import java.util.List;

public record UpdateLeadScoreRulesRequest(
        @NotEmpty List<@Valid Rule> rules) {
    public record Rule(
            @NotNull Integer id,
            @NotBlank @Size(max = 50) String ruleCode,
            @NotNull Integer scoreChange,
            LeadStage fixedStage) {
    }
}
