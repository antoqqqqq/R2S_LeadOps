package org.example.r2s_leadops.DTO.response;

import java.time.Instant;

public record LeadScoreEventResponse(
        Long id,
        Long leadId,
        String ruleCode,
        String description,
        int scoreChange,
        int scoreAfter,
        Instant createdAt) {
}
