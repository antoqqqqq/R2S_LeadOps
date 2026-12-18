package org.example.r2s_leadops.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "lead_import_batches")
@Getter
@Setter
public class LeadImportBatch {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "uploaded_by", nullable = false)
    private Integer uploadedBy;

    @Column(name = "csv_content", nullable = false, columnDefinition = "TEXT")
    private String csvContent;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;
}
