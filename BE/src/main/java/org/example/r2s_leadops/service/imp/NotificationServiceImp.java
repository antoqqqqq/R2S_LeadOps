package org.example.r2s_leadops.service.imp;

import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.response.NotificationResponse;
import org.example.r2s_leadops.constant.enumarate.NotificationReferenceType;
import org.example.r2s_leadops.constant.enumarate.NotificationType;
import org.example.r2s_leadops.entity.Notification;
import org.example.r2s_leadops.entity.NotificationRecipient;
import org.example.r2s_leadops.entity.User;
import org.example.r2s_leadops.repository.NotificationRecipientRepository;
import org.example.r2s_leadops.repository.NotificationRepository;
import org.example.r2s_leadops.service.NotificationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImp implements NotificationService {
    private final NotificationRepository notificationRepository;
    private final NotificationRecipientRepository recipientRepository;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<List<NotificationResponse>> getMyNotifications(Pageable pageable, Boolean unreadOnly) {
        User user = currentUser();
        Page<NotificationRecipient> page;
        if (unreadOnly == null) {
            page = recipientRepository.findByUser_IdOrderByNotification_CreatedAtDesc(user.getId(), pageable);
        } else {
            page = recipientRepository.findByUser_IdAndIsReadOrderByNotification_CreatedAtDesc(
                    user.getId(), !unreadOnly, pageable);
        }
        return PageResponse.from(page, this::toResponse);
    }

    @Override
    @Transactional
    public NotificationResponse markRead(Integer notificationId) {
        User user = currentUser();
        NotificationRecipient recipient = recipientRepository
                .findByNotification_IdAndUser_Id(notificationId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!recipient.getIsRead()) {
            recipient.setIsRead(true);
            recipient.setReadAt(Instant.now());
            recipientRepository.save(recipient);
        }
        return toResponse(recipient);
    }

    @Override
    @Transactional
    public int markAllRead() {
        return recipientRepository.markAllReadForUser(currentUser().getId(), Instant.now());
    }

    @Override
    @Transactional
    public void notifyUser(
            User recipient,
            NotificationType type,
            String title,
            String message,
            NotificationReferenceType referenceType,
            Integer referenceId) {
        if (recipient == null) return;

        Notification notification = new Notification();
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setReferenceType(referenceType);
        notification.setReferenceId(referenceId);
        notification.setCreatedAt(Instant.now());
        notification = notificationRepository.save(notification);

        NotificationRecipient notificationRecipient = new NotificationRecipient();
        notificationRecipient.setNotification(notification);
        notificationRecipient.setUser(recipient);
        notificationRecipient.setIsRead(false);
        recipientRepository.save(notificationRecipient);
    }

    private User currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User user)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return user;
    }

    private NotificationResponse toResponse(NotificationRecipient recipient) {
        Notification notification = recipient.getNotification();
        return new NotificationResponse(
                notification.getId(),
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getReferenceType(),
                notification.getReferenceId(),
                recipient.getIsRead(),
                recipient.getReadAt(),
                notification.getCreatedAt());
    }
}
