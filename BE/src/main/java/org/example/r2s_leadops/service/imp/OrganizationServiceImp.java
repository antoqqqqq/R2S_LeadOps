package org.example.r2s_leadops.service.imp;

import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.OrganizationRequest;
import org.example.r2s_leadops.DTO.response.OrganizationResponse;
import org.example.r2s_leadops.entity.Organization;
import org.example.r2s_leadops.exception.ResourceNotFoundException;
import org.example.r2s_leadops.repository.OrganizationRepository;
import org.example.r2s_leadops.repository.UserRepository;
import org.example.r2s_leadops.service.OrganizationService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.List;

@Service
public class OrganizationServiceImp implements OrganizationService {
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;

    public OrganizationServiceImp(
            OrganizationRepository organizationRepository,
            UserRepository userRepository) {
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
    }

    @Override
    public PageResponse<List<OrganizationResponse>> getOrganizations(
            int page, int size, String search, String status) {
        validatePage(page, size);
        if (status != null && !status.isBlank()
                && !"ACTIVE".equalsIgnoreCase(status) && !"INACTIVE".equalsIgnoreCase(status)) {
            throw new IllegalArgumentException("Organization status must be ACTIVE or INACTIVE");
        }
        Specification<Organization> spec = Specification.where(matchesSearch(search))
                .and(hasStatus(status));
        var result = organizationRepository.findAll(spec,
                PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "name")));
        return PageResponse.from(result, this::toResponse);
    }

    @Override
    public OrganizationResponse getOrganization(Long id) {
        return toResponse(findOrganization(id));
    }

    @Override
    @Transactional
    public OrganizationResponse createOrganization(OrganizationRequest request) {
        String code = normalizeCode(request.code());
        if (organizationRepository.existsByCodeIgnoreCase(code)) {
            throw new IllegalArgumentException("Organization code already exists");
        }
        Organization organization = new Organization();
        apply(organization, request, code);
        return toResponse(organizationRepository.save(organization));
    }

    @Override
    @Transactional
    public OrganizationResponse updateOrganization(Long id, OrganizationRequest request) {
        Organization organization = findOrganization(id);
        String code = normalizeCode(request.code());
        if (organizationRepository.existsByCodeIgnoreCaseAndIdNot(code, organization.getId())) {
            throw new IllegalArgumentException("Organization code already exists");
        }
        apply(organization, request, code);
        return toResponse(organizationRepository.save(organization));
    }

    @Override
    @Transactional
    public OrganizationResponse activateOrganization(Long id) {
        Organization organization = findOrganization(id);
        organization.setStatus("ACTIVE");
        return toResponse(organizationRepository.save(organization));
    }

    @Override
    @Transactional
    public OrganizationResponse deactivateOrganization(Long id) {
        Organization organization = findOrganization(id);
        if (userRepository.countByOrganization_Id(organization.getId()) > 0) {
            throw new IllegalArgumentException("Cannot deactivate an organization with assigned users");
        }
        organization.setStatus("INACTIVE");
        return toResponse(organizationRepository.save(organization));
    }

    private Organization findOrganization(Long id) {
        if (id == null || id < 1 || id > Integer.MAX_VALUE) {
            throw ResourceNotFoundException.organizationNotFound(id);
        }
        return organizationRepository.findById(id.intValue())
                .orElseThrow(() -> ResourceNotFoundException.organizationNotFound(id));
    }

    private OrganizationResponse toResponse(Organization organization) {
        return new OrganizationResponse(
                organization.getId().longValue(),
                organization.getName(),
                organization.getCode(),
                organization.getContactEmail(),
                organization.getPhone(),
                organization.getAddress(),
                organization.getStatus(),
                userRepository.countByOrganization_Id(organization.getId()),
                organization.getCreatedAt(),
                organization.getUpdatedAt());
    }

    private void apply(Organization organization, OrganizationRequest request, String code) {
        organization.setName(request.name().trim());
        organization.setCode(code);
        organization.setContactEmail(request.contactEmail());
        organization.setPhone(request.phone());
        organization.setAddress(request.address());
    }

    private String normalizeCode(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }

    private Specification<Organization> matchesSearch(String search) {
        return (root, query, cb) -> {
            if (search == null || search.isBlank()) return null;
            String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("name")), pattern),
                    cb.like(cb.lower(root.get("code")), pattern));
        };
    }

    private Specification<Organization> hasStatus(String status) {
        return (root, query, cb) -> status == null || status.isBlank()
                ? null
                : cb.equal(root.get("status"), status.trim().toUpperCase(Locale.ROOT));
    }

    private void validatePage(int page, int size) {
        if (page < 0 || size < 1 || size > 200) {
            throw new IllegalArgumentException("Page must be non-negative and size must be between 1 and 200");
        }
    }
}
