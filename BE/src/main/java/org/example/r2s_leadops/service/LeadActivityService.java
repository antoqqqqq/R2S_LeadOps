package org.example.r2s_leadops.service;

import org.example.r2s_leadops.DTO.response.LeadActivityResponse;

import java.util.List;

public interface LeadActivityService {
    List<LeadActivityResponse> getLeadActivities(String userId);
    LeadActivityResponse createLeadActivity(String userId, String activity);
}
