package org.example.r2s_leadops.service;

import org.example.r2s_leadops.DTO.request.IntegrationConfigRequest;
import org.example.r2s_leadops.DTO.response.IntegrationConfigResponse;
import org.example.r2s_leadops.DTO.response.WebhookLeadResponse;

import java.util.List;
import java.util.Map;

public interface IntegrationService {
    List<IntegrationConfigResponse> getConfigurations();

    IntegrationConfigResponse updateConfiguration(String channel, IntegrationConfigRequest request);

    WebhookLeadResponse receiveLead(
            String channel, Map<String, Object> payload, String signature, String idempotencyKey);

    String verifyWebhook(String channel, String mode, String verifyToken, String challenge);
}
