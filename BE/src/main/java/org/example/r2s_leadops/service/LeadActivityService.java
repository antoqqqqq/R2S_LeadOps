package org.example.r2s_leadops.service;

import org.example.r2s_leadops.DTO.response.LeadActivityResponse;

import org.example.r2s_leadops.DTO.request.CreateActivityRequest;
import org.example.r2s_leadops.DTO.PageResponse;
import org.springframework.data.domain.Pageable;

public interface LeadActivityService {
    PageResponse<java.util.List<LeadActivityResponse>> getLeadActivities(Integer leadId, Pageable pageable);
    LeadActivityResponse createLeadActivity(Integer leadId, CreateActivityRequest request);
    LeadActivityResponse updateLeadActivity(Integer leadId, Integer activityId, CreateActivityRequest request);
    PageResponse<java.util.List<LeadActivityResponse>> getAppointmentActivities(Integer appointmentId, Pageable pageable);
}
