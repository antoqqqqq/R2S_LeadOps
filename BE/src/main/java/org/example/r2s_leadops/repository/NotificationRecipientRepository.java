package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.NotificationRecipient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface NotificationRecipientRepository extends JpaRepository<NotificationRecipient, Integer> {
    Page<NotificationRecipient> findByUser_IdOrderByNotification_CreatedAtDesc(Integer userId, Pageable pageable);

    Page<NotificationRecipient> findByUser_IdAndIsReadOrderByNotification_CreatedAtDesc(
            Integer userId,
            Boolean isRead,
            Pageable pageable);

    Optional<NotificationRecipient> findByNotification_IdAndUser_Id(Integer notificationId, Integer userId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update NotificationRecipient recipient
            set recipient.isRead = true, recipient.readAt = :readAt
            where recipient.user.id = :userId and recipient.isRead = false
            """)
    int markAllReadForUser(@Param("userId") Integer userId, @Param("readAt") Instant readAt);
}
