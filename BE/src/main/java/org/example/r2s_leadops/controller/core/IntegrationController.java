package org.example.r2s_leadops.controller.core;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.request.IntegrationConfigRequest;
import org.example.r2s_leadops.DTO.response.IntegrationConfigResponse;
import org.example.r2s_leadops.DTO.response.WebhookLeadResponse;
import org.example.r2s_leadops.service.IntegrationService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class IntegrationController {
    private final IntegrationService integrationService;

    @GetMapping("/admin/integrations")
    @PreAuthorize("hasRole('ADMIN')")
    public List<IntegrationConfigResponse> getConfigurations() {
        return integrationService.getConfigurations();
    }

    @PutMapping("/admin/integrations/{channel}")
    @PreAuthorize("hasRole('ADMIN')")
    public IntegrationConfigResponse updateConfiguration(
            @PathVariable String channel,
            @Valid @RequestBody IntegrationConfigRequest request) {
        return integrationService.updateConfiguration(channel, request);
    }

    @PostMapping("/integrations/{channel}/leads")
    public WebhookLeadResponse receiveLead(
            @PathVariable String channel,
            @RequestBody Map<String, Object> payload,
            @RequestHeader(value = "X-Signature", required = false) String signature,
            @RequestHeader(value = "X-Idempotency-Key", required = false) String idempotencyKey) {
        return integrationService.receiveLead(channel, payload, signature, idempotencyKey);
    }

    @GetMapping("/integrations/{channel}/verify")
    public String verifyWebhook(
            @PathVariable String channel,
            @RequestParam(name = "hub.mode", required = false) String mode,
            @RequestParam(name = "hub.verify_token", required = false) String verifyToken,
            @RequestParam(name = "hub.challenge", required = false) String challenge) {
        return integrationService.verifyWebhook(channel, mode, verifyToken, challenge);
    }
}
