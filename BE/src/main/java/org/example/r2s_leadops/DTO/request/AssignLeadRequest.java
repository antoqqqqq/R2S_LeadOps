package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AssignLeadRequest(
        @NotNull Long ownerId,
        @Size(max = 1000) String note) {
}
