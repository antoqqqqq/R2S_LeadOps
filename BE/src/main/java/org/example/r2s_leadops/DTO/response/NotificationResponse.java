package org.example.r2s_leadops.DTO.response;

import org.example.r2s_leadops.constant.enumarate.NotificationReferenceType;
import org.example.r2s_leadops.constant.enumarate.NotificationType;

import java.time.Instant;

public record NotificationResponse(
        Integer id,
        NotificationType type,
        String title,
        String message,
        NotificationReferenceType referenceType,
        Integer referenceId,
        Boolean isRead,
        Instant readAt,
        Instant createdAt) {
}
