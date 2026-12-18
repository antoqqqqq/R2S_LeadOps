package org.example.r2s_leadops.DTO.response;

import java.time.Instant;

public record OrganizationResponse(
        Long id,
        String name,
        String code,
        String contactEmail,
        String phone,
        String address,
        String status,
        long userCount,
        Instant createdAt,
        Instant updatedAt) {
}
