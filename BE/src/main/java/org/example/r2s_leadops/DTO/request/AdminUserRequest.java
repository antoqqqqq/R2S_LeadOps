package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.example.r2s_leadops.constant.enumarate.UserRole;

public record AdminUserRequest(
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Email @Size(max = 255) String email,
        @Size(max = 30) String phone,
        @NotNull Long organizationId,
        @NotNull UserRole role,
        @Size(min = 8, max = 128) String password) {
}
