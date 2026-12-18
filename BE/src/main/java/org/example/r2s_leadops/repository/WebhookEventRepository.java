package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.WebhookEvent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WebhookEventRepository extends JpaRepository<WebhookEvent, Integer> {
    java.util.Optional<WebhookEvent> findBySourceAndExternalEventId(String source, String externalEventId);
}
