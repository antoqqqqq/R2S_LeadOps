package org.example.r2s_leadops.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "integration_configs")
@Getter
@Setter
public class IntegrationConfig {
    @Id
    @Column(length = 50)
    private String channel;

    @Column(nullable = false)
    private boolean enabled;

    @Column(name = "encrypted_credential", length = 4096)
    private String encryptedCredential;

    @Column(name = "encrypted_webhook_secret", length = 4096)
    private String encryptedWebhookSecret;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
