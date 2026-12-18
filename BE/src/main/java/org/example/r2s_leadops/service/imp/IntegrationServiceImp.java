package org.example.r2s_leadops.service.imp;

import org.example.r2s_leadops.DTO.request.IntegrationConfigRequest;
import org.example.r2s_leadops.DTO.response.IntegrationConfigResponse;
import org.example.r2s_leadops.DTO.response.WebhookLeadResponse;
import org.example.r2s_leadops.DTO.request.CreateLeadRequest;
import org.example.r2s_leadops.entity.IntegrationConfig;
import org.example.r2s_leadops.entity.WebhookEvent;
import org.example.r2s_leadops.repository.IntegrationConfigRepository;
import org.example.r2s_leadops.repository.LeadOpportunityRepository;
import org.example.r2s_leadops.repository.WebhookEventRepository;
import org.example.r2s_leadops.service.IntegrationSecretCipher;
import org.example.r2s_leadops.service.LeadService;
import org.example.r2s_leadops.service.IntegrationService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class IntegrationServiceImp implements IntegrationService {
    private final IntegrationConfigRepository configRepository;
    private final WebhookEventRepository eventRepository;
    private final LeadOpportunityRepository leadOpportunityRepository;
    private final IntegrationSecretCipher secretCipher;
    private final LeadService leadService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public IntegrationServiceImp(
            IntegrationConfigRepository configRepository,
            WebhookEventRepository eventRepository,
            LeadOpportunityRepository leadOpportunityRepository,
            IntegrationSecretCipher secretCipher,
            LeadService leadService) {
        this.configRepository = configRepository;
        this.eventRepository = eventRepository;
        this.leadOpportunityRepository = leadOpportunityRepository;
        this.secretCipher = secretCipher;
        this.leadService = leadService;
    }

    @Override
    public List<IntegrationConfigResponse> getConfigurations() {
        return configRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public IntegrationConfigResponse updateConfiguration(
            String channel, IntegrationConfigRequest request) {
        String normalizedChannel = normalizeChannel(channel);
        IntegrationConfig config = configRepository.findById(normalizedChannel)
                .orElseGet(() -> {
                    IntegrationConfig created = new IntegrationConfig();
                    created.setChannel(normalizedChannel);
                    return created;
                });
        config.setEnabled(request.enabled());
        if (request.credential() != null && !request.credential().isBlank()) {
            config.setEncryptedCredential(secretCipher.encrypt(request.credential()));
        }
        if (request.webhookSecret() != null && !request.webhookSecret().isBlank()) {
            config.setEncryptedWebhookSecret(secretCipher.encrypt(request.webhookSecret()));
        }
        if (request.enabled() && config.getEncryptedWebhookSecret() == null) {
            throw new IllegalArgumentException("An enabled integration requires a webhook secret");
        }
        config.setUpdatedAt(Instant.now());
        return toResponse(configRepository.save(config));
    }

    @Override
    @Transactional
    public WebhookLeadResponse receiveLead(
            String channel, Map<String, Object> payload, String signature, String idempotencyKey) {
        String normalizedChannel = normalizeChannel(channel);
        IntegrationConfig config = configRepository.findByChannelForUpdate(normalizedChannel)
                .filter(IntegrationConfig::isEnabled)
                .orElseThrow(() -> new IllegalArgumentException("Integration is disabled or not configured"));
        String secret = secretCipher.decrypt(config.getEncryptedWebhookSecret());
        if (secret == null || secret.isBlank() || !verifySignature(payload, signature, secret)) {
            throw new org.springframework.security.access.AccessDeniedException("Invalid webhook signature");
        }
        String eventId = idempotencyKey == null || idempotencyKey.isBlank()
                ? null : idempotencyKey.trim();
        if (eventId != null) {
            var previous = eventRepository.findBySourceAndExternalEventId(normalizedChannel, eventId);
            if (previous.isPresent()) {
                WebhookEvent event = previous.get();
                return new WebhookLeadResponse(event.getProcessingStatus(),
                        asLong(event.getProcessedLeadId()), asLong(event.getProcessedOpportunityId()), true);
            }
        }

        CreateLeadRequest request = new CreateLeadRequest();
        request.setFullName(text(payload, "fullName"));
        request.setPhone(text(payload, "phone"));
        request.setEmail(text(payload, "email"));
        request.setCourseId(number(payload, "courseId"));
        request.setLeadSource(firstNonBlank(text(payload, "leadSource"),
                isLeadSource(normalizedChannel) ? normalizedChannel : "OTHER"));
        request.setCampaignCode(text(payload, "campaignCode"));
        request.setManychatId(text(payload, "manychatId"));
        request.setMessengerId(text(payload, "messengerId"));
        request.setZaloUid(text(payload, "zaloUid"));
        request.setCurrentLevel(text(payload, "currentLevel"));
        request.setCareerGoal(text(payload, "careerGoal"));
        request.setPainPoint(text(payload, "painPoint"));
        request.setStartTimeline(text(payload, "startTimeline"));
        request.setPreferredChannel(text(payload, "preferredChannel"));
        request.setDoNotContact(Boolean.TRUE.equals(payload.get("doNotContact")));
        if (request.getFullName() == null || request.getPhone() == null || request.getCourseId() == null) {
            throw new IllegalArgumentException("Webhook payload requires fullName, phone and courseId");
        }

        LeadResponseWithIds result = createLeadWithIds(request);
        WebhookEvent event = new WebhookEvent();
        event.setSource(normalizedChannel);
        event.setExternalEventId(eventId);
        event.setPayload(payload);
        event.setProcessingStatus("PROCESSED");
        event.setReceivedAt(Instant.now());
        event.setProcessedAt(Instant.now());
        event.setProcessedLeadId(result.leadId());
        event.setProcessedOpportunityId(result.opportunityId());
        eventRepository.save(event);
        return new WebhookLeadResponse("PROCESSED", result.leadId().longValue(),
                result.opportunityId().longValue(), false);
    }

    @Override
    public String verifyWebhook(String channel, String mode, String verifyToken, String challenge) {
        String normalizedChannel = normalizeChannel(channel);
        IntegrationConfig config = configRepository.findById(normalizedChannel)
                .filter(IntegrationConfig::isEnabled)
                .orElseThrow(() -> new IllegalArgumentException("Integration is disabled or not configured"));
        String expectedToken = secretCipher.decrypt(config.getEncryptedWebhookSecret());
        if (!"subscribe".equalsIgnoreCase(mode) || expectedToken == null || verifyToken == null
                || !MessageDigest.isEqual(expectedToken.getBytes(StandardCharsets.UTF_8),
                verifyToken.getBytes(StandardCharsets.UTF_8))
                || challenge == null || challenge.isBlank()) {
            throw new org.springframework.security.access.AccessDeniedException("Webhook verification failed");
        }
        return challenge;
    }

    private record LeadResponseWithIds(Integer leadId, Integer opportunityId) { }

    private LeadResponseWithIds createLeadWithIds(CreateLeadRequest request) {
        var response = leadService.createLead(request);
        var opportunity = leadOpportunityRepository.findById(Math.toIntExact(response.getId()))
                .orElseThrow(() -> new IllegalStateException("Created lead opportunity could not be reloaded"));
        return new LeadResponseWithIds(opportunity.getLead().getId(), opportunity.getId());
    }

    private IntegrationConfigResponse toResponse(IntegrationConfig config) {
        return new IntegrationConfigResponse(config.getChannel(), config.isEnabled(),
                config.getEncryptedCredential() != null, config.getEncryptedWebhookSecret() != null);
    }

    private String normalizeChannel(String channel) {
        if (channel == null || !channel.matches("[A-Za-z0-9_-]{1,50}")) {
            throw new IllegalArgumentException("Invalid integration channel");
        }
        return channel.toUpperCase(Locale.ROOT);
    }

    private boolean verifySignature(Map<String, Object> payload, String signature, String secret) {
        if (signature == null || signature.isBlank()) return false;
        try {
            byte[] json = objectMapper.writeValueAsBytes(canonicalize(payload));
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] expected = mac.doFinal(json);
            String normalizedSignature = signature.startsWith("sha256=")
                    ? signature.substring(7) : signature;
            byte[] supplied;
            try {
                supplied = HexFormat.of().parseHex(normalizedSignature);
            } catch (IllegalArgumentException notHex) {
                try {
                    supplied = Base64.getDecoder().decode(normalizedSignature);
                } catch (IllegalArgumentException notBase64) {
                    return false;
                }
            }
            return MessageDigest.isEqual(expected, supplied);
        } catch (JsonProcessingException | java.security.GeneralSecurityException exception) {
            throw new IllegalStateException("Unable to validate webhook signature", exception);
        }
    }

    private Object canonicalize(Object value) {
        if (value instanceof Map<?, ?> map) {
            Map<String, Object> sorted = new java.util.TreeMap<>();
            map.forEach((key, nestedValue) -> sorted.put(key.toString(), canonicalize(nestedValue)));
            return sorted;
        }
        if (value instanceof List<?> list) {
            return list.stream().map(this::canonicalize).toList();
        }
        return value;
    }

    private String text(Map<String, Object> payload, String key) {
        Object value = payload.get(key);
        return value == null ? null : value.toString();
    }

    private Long number(Map<String, Object> payload, String key) {
        Object value = payload.get(key);
        if (value == null) return null;
        try {
            return Long.valueOf(value.toString());
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException(key + " must be an integer");
        }
    }

    private String firstNonBlank(String preferred, String fallback) {
        return preferred == null || preferred.isBlank() ? fallback : preferred;
    }

    private boolean isLeadSource(String value) {
        try {
            org.example.r2s_leadops.constant.enumarate.LeadSourceEnum.valueOf(value);
            return true;
        } catch (IllegalArgumentException exception) {
            return false;
        }
    }

    private Long asLong(Integer value) {
        return value == null ? null : value.longValue();
    }
}
