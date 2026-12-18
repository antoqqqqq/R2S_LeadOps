package org.example.r2s_leadops.controller.core;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.OrganizationRequest;
import org.example.r2s_leadops.DTO.response.OrganizationResponse;
import org.example.r2s_leadops.service.OrganizationService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/organizations")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class OrganizationController {
    private final OrganizationService organizationService;

    @GetMapping
    public PageResponse<List<OrganizationResponse>> getOrganizations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {
        return organizationService.getOrganizations(page, size, search, status);
    }

    @GetMapping("/{id}")
    public OrganizationResponse getOrganization(@PathVariable Long id) {
        return organizationService.getOrganization(id);
    }

    @PostMapping
    public OrganizationResponse createOrganization(@Valid @RequestBody OrganizationRequest request) {
        return organizationService.createOrganization(request);
    }

    @PutMapping("/{id}")
    public OrganizationResponse updateOrganization(
            @PathVariable Long id,
            @Valid @RequestBody OrganizationRequest request) {
        return organizationService.updateOrganization(id, request);
    }

    @PatchMapping("/{id}/activate")
    public OrganizationResponse activateOrganization(@PathVariable Long id) {
        return organizationService.activateOrganization(id);
    }

    @PatchMapping("/{id}/deactivate")
    public OrganizationResponse deactivateOrganization(@PathVariable Long id) {
        return organizationService.deactivateOrganization(id);
    }
}
