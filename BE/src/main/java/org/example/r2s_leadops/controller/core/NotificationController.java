package org.example.r2s_leadops.controller.core;

import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.response.NotificationResponse;
import org.example.r2s_leadops.service.NotificationService;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class NotificationController {
    private final NotificationService notificationService;

    @GetMapping("/api/v1/notifications")
    public PageResponse<List<NotificationResponse>> getMyNotifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Boolean unreadOnly) {
        var pageable = PageRequest.of(page, size);
        return notificationService.getMyNotifications(pageable, unreadOnly);
    }

    @PatchMapping("/api/v1/notifications/{notificationId}/read")
    public NotificationResponse markRead(@PathVariable Integer notificationId) {
        return notificationService.markRead(notificationId);
    }

    @PatchMapping("/api/v1/notifications/read-all")
    public ResponseEntity<Void> markAllRead() {
        notificationService.markAllRead();
        return ResponseEntity.noContent().build();
    }
}
