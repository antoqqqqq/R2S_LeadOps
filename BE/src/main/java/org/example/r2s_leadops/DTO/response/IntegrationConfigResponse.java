package org.example.r2s_leadops.DTO.response;

public record IntegrationConfigResponse(
        String channel,
        boolean enabled,
        boolean hasCredential,
        boolean hasWebhookSecret) {
}
