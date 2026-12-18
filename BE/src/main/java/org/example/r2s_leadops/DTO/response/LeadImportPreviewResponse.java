package org.example.r2s_leadops.DTO.response;

import java.util.List;

public record LeadImportPreviewResponse(
        String importId,
        int totalRows,
        int validRows,
        int skippedRows,
        List<RowResult> rows) {
    public record RowResult(int rowNumber, String status, String reason) {
    }
}
