package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.NotBlank;

public record ImportConfirmRequest(@NotBlank String importId) {
}
