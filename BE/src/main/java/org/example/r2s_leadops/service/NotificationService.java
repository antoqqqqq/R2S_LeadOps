package org.example.r2s_leadops.service;

import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.response.NotificationResponse;
import org.example.r2s_leadops.constant.enumarate.NotificationReferenceType;
import org.example.r2s_leadops.constant.enumarate.NotificationType;
import org.example.r2s_leadops.entity.User;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface NotificationService {
    PageResponse<List<NotificationResponse>> getMyNotifications(Pageable pageable, Boolean unreadOnly);

    NotificationResponse markRead(Integer notificationId);

    int markAllRead();

    void notifyUser(
            User recipient,
            NotificationType type,
            String title,
            String message,
            NotificationReferenceType referenceType,
            Integer referenceId);
}
