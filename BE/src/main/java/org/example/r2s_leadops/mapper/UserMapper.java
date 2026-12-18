package org.example.r2s_leadops.mapper;

import org.example.r2s_leadops.DTO.response.UserResponse;
import org.example.r2s_leadops.entity.User;

public final class UserMapper {

    private UserMapper() {
    }

    public static UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .organizationId(user.getOrganization() == null ? null : user.getOrganization().getId())
                .organizationName(user.getOrganization() == null ? null : user.getOrganization().getName())
                .role(user.getRole().getCode())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
