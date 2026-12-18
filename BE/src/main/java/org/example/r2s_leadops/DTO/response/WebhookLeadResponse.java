package org.example.r2s_leadops.DTO.response;

public record WebhookLeadResponse(
        String status,
        Long leadId,
        Long opportunityId,
        boolean duplicate) {
}
