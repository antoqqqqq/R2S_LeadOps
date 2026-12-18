package org.example.r2s_leadops.service;

import org.example.r2s_leadops.constant.enumarate.NotificationReferenceType;
import org.example.r2s_leadops.constant.enumarate.NotificationType;
import org.example.r2s_leadops.entity.Notification;
import org.example.r2s_leadops.entity.NotificationRecipient;
import org.example.r2s_leadops.entity.User;
import org.example.r2s_leadops.repository.NotificationRecipientRepository;
import org.example.r2s_leadops.repository.NotificationRepository;
import org.example.r2s_leadops.service.imp.NotificationServiceImp;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceImpTest {
    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private NotificationRecipientRepository recipientRepository;

    @InjectMocks
    private NotificationServiceImp service;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void markReadUpdatesOnlyTheCurrentUsersRecipient() {
        User user = authenticatedUser(7);
        Notification notification = new Notification();
        notification.setId(12);
        notification.setType(NotificationType.SYSTEM);
        notification.setTitle("System");
        notification.setMessage("Update");
        NotificationRecipient recipient = new NotificationRecipient();
        recipient.setNotification(notification);
        recipient.setUser(user);
        recipient.setIsRead(false);
        when(recipientRepository.findByNotification_IdAndUser_Id(12, 7))
                .thenReturn(Optional.of(recipient));

        var response = service.markRead(12);

        assertTrue(response.isRead());
        assertNotNull(response.readAt());
        verify(recipientRepository).save(recipient);
    }

    @Test
    void markReadDoesNotExposeAnotherUsersNotification() {
        authenticatedUser(7);
        when(recipientRepository.findByNotification_IdAndUser_Id(12, 7))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.markRead(12));

        assertEquals(404, exception.getStatusCode().value());
    }

    @Test
    void notifyUserPersistsNotificationAndRecipientTogether() {
        User recipientUser = new User();
        recipientUser.setId(9);
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> {
            Notification notification = invocation.getArgument(0);
            notification.setId(21);
            return notification;
        });
        ArgumentCaptor<NotificationRecipient> recipientCaptor =
                ArgumentCaptor.forClass(NotificationRecipient.class);

        service.notifyUser(
                recipientUser,
                NotificationType.LEAD_ASSIGNED,
                "Lead assigned",
                "Lead was assigned to you",
                NotificationReferenceType.LEAD,
                5);

        verify(notificationRepository).save(any(Notification.class));
        verify(recipientRepository).save(recipientCaptor.capture());
        NotificationRecipient savedRecipient = recipientCaptor.getValue();
        assertEquals(9, savedRecipient.getUser().getId());
        assertEquals(21, savedRecipient.getNotification().getId());
        assertEquals(Boolean.FALSE, savedRecipient.getIsRead());
    }

    private User authenticatedUser(Integer id) {
        User user = new User();
        user.setId(id);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(user, null, List.of()));
        return user;
    }
}
