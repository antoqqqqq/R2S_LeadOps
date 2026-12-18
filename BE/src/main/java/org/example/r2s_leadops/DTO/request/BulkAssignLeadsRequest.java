package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record BulkAssignLeadsRequest(
        @NotEmpty List<@NotNull Long> leadIds,
        @NotNull Long ownerId,
        @Size(max = 1000) String note) {
}
