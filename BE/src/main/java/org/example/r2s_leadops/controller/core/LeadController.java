package org.example.r2s_leadops.controller.core;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.AssignLeadRequest;
import org.example.r2s_leadops.DTO.request.BulkAssignLeadsRequest;
import org.example.r2s_leadops.DTO.request.CreateLeadRequest;
import org.example.r2s_leadops.DTO.request.ImportConfirmRequest;
import org.example.r2s_leadops.DTO.request.LeadUpdateRequest;
import org.example.r2s_leadops.DTO.response.BulkAssignmentResponse;
import org.example.r2s_leadops.DTO.response.LeadImportPreviewResponse;
import org.example.r2s_leadops.DTO.response.LeadImportResultResponse;
import org.example.r2s_leadops.DTO.response.LeadResponse;
import org.example.r2s_leadops.DTO.response.LeadScoreEventResponse;
import org.example.r2s_leadops.constant.enumarate.LeadSourceEnum;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.example.r2s_leadops.service.LeadService;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v1/leads")
@RequiredArgsConstructor
public class LeadController {
    private final LeadService leadService;

    @GetMapping
    public PageResponse<List<LeadResponse>> getLeads(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) LeadStage stage,
            @RequestParam(required = false) LeadSourceEnum source,
            @RequestParam(required = false) Long ownerId,
            @RequestParam(required = false) Instant createdFrom,
            @RequestParam(required = false) Instant createdTo,
            @RequestParam(required = false) Instant followUpFrom,
            @RequestParam(required = false) Instant followUpTo,
            @RequestParam(required = false) Boolean closed,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortDirection) {
        boolean hasAdvancedCriteria = stage != null || source != null || ownerId != null
                || createdFrom != null || createdTo != null || followUpFrom != null
                || followUpTo != null || closed != null || sortBy != null || sortDirection != null;
        if (hasAdvancedCriteria) {
            return leadService.searchLeads(page, size, search, stage, source, ownerId,
                    createdFrom, createdTo, followUpFrom, followUpTo, closed, sortBy, sortDirection);
        }
        return leadService.getLeads(page, size, search);
    }

    @GetMapping("/me")
    public PageResponse<List<LeadResponse>> getMyLeads(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        return leadService.getmyLeads(page, size, search);
    }

    @GetMapping("/{id}")
    public LeadResponse getLeadById(@PathVariable Long id) {
        return leadService.getLeadById(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public LeadResponse createLead(@Valid @RequestBody CreateLeadRequest request) {
        return leadService.createLead(request);
    }

    @PutMapping("/{id}")
    public LeadResponse updateLead(
            @PathVariable Long id,
            @Valid @RequestBody LeadUpdateRequest request) {
        return leadService.updateLead(id, request);
    }

    @PatchMapping("/{id}/owner")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public LeadResponse assignLead(
            @PathVariable Long id,
            @Valid @RequestBody AssignLeadRequest request) {
        return leadService.assignLead(id, request);
    }

    @PostMapping("/assignments/bulk")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public BulkAssignmentResponse bulkAssignLeads(
            @Valid @RequestBody BulkAssignLeadsRequest request) {
        return leadService.bulkAssignLeads(request);
    }

    @PostMapping(value = "/import/preview", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public LeadImportPreviewResponse previewLeadImport(@RequestParam("file") MultipartFile file) {
        return leadService.previewLeadImport(file);
    }

    @PostMapping("/import/confirm")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public LeadImportResultResponse confirmLeadImport(
            @Valid @RequestBody ImportConfirmRequest request) {
        return leadService.confirmLeadImport(request);
    }

    @GetMapping("/{id}/score-events")
    public PageResponse<List<LeadScoreEventResponse>> getScoreEvents(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return leadService.getScoreEvents(id, page, size);
    }
}
