package org.example.r2s_leadops.service;

import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.AssignLeadRequest;
import org.example.r2s_leadops.DTO.request.BulkAssignLeadsRequest;
import org.example.r2s_leadops.DTO.request.CreateLeadRequest;
import org.example.r2s_leadops.DTO.request.ImportConfirmRequest;
import org.example.r2s_leadops.DTO.response.LeadResponse;
import org.example.r2s_leadops.DTO.response.BulkAssignmentResponse;
import org.example.r2s_leadops.DTO.response.LeadImportPreviewResponse;
import org.example.r2s_leadops.DTO.response.LeadImportResultResponse;
import org.example.r2s_leadops.DTO.response.LeadScoreEventResponse;
import org.example.r2s_leadops.constant.enumarate.LeadSourceEnum;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.springframework.data.domain.Page;
import org.example.r2s_leadops.DTO.request.LeadUpdateRequest;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;

public interface LeadService {
    PageResponse<List<LeadResponse>> getmyLeads(int page, int size, String search);
    PageResponse<List<LeadResponse>> getLeads(int page, int size, String search);
    PageResponse<List<LeadResponse>> searchLeads(
            int page, int size, String search, LeadStage stage, LeadSourceEnum source, Long ownerId,
            Instant createdFrom, Instant createdTo, Instant followUpFrom, Instant followUpTo,
            Boolean closed, String sortBy, String sortDirection);
    LeadResponse getLeadById(Long id);
    LeadResponse createLead(CreateLeadRequest request);
    LeadResponse updateLead(Long id, LeadUpdateRequest request);
    LeadResponse assignLead(Long id, AssignLeadRequest request);
    BulkAssignmentResponse bulkAssignLeads(BulkAssignLeadsRequest request);
    LeadImportPreviewResponse previewLeadImport(MultipartFile file);
    LeadImportResultResponse confirmLeadImport(ImportConfirmRequest request);
    PageResponse<List<LeadScoreEventResponse>> getScoreEvents(Long leadId, int page, int size);
}
