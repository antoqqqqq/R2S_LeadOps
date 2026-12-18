package org.example.r2s_leadops.DTO.response;

public record LeadImportResultResponse(
        String importId,
        int totalRows,
        int createdRows,
        int skippedRows,
        int failedRows) {
}
