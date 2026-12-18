package org.example.r2s_leadops.DTO.response;

import java.util.List;

public record BulkAssignmentResponse(
        List<Long> assignedLeadIds,
        List<AssignmentFailure> failed) {
    public record AssignmentFailure(Long leadId, String reason) {
    }
}
