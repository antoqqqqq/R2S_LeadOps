package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.Size;

public record IntegrationConfigRequest(
        boolean enabled,
        @Size(max = 1000) String credential,
        @Size(max = 1000) String webhookSecret) {
}
