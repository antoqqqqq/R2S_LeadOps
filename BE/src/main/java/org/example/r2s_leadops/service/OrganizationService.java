package org.example.r2s_leadops.service;

import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.OrganizationRequest;
import org.example.r2s_leadops.DTO.response.OrganizationResponse;

import java.util.List;

public interface OrganizationService {
    PageResponse<List<OrganizationResponse>> getOrganizations(
            int page, int size, String search, String status);

    OrganizationResponse getOrganization(Long id);

    OrganizationResponse createOrganization(OrganizationRequest request);

    OrganizationResponse updateOrganization(Long id, OrganizationRequest request);

    OrganizationResponse activateOrganization(Long id);

    OrganizationResponse deactivateOrganization(Long id);
}
