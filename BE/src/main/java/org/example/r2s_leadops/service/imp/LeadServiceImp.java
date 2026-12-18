package org.example.r2s_leadops.service.imp;

import io.jsonwebtoken.Claims;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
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
import org.example.r2s_leadops.DTO.request.LeadUpdateRequest;
import org.example.r2s_leadops.constant.enumarate.LeadSourceEnum;
import org.example.r2s_leadops.entity.User;
import org.example.r2s_leadops.entity.Lead;
import org.example.r2s_leadops.entity.LeadAssignment;
import org.example.r2s_leadops.entity.LeadOpportunity;
import org.example.r2s_leadops.entity.LeadScoreEvent;
import org.example.r2s_leadops.entity.LeadImportBatch;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.example.r2s_leadops.constant.enumarate.NotificationReferenceType;
import org.example.r2s_leadops.constant.enumarate.NotificationType;
import org.example.r2s_leadops.constant.enumarate.UserRole;
import org.example.r2s_leadops.constant.enumarate.UserStatus;
import org.example.r2s_leadops.exception.ResourceNotFoundException;
import org.example.r2s_leadops.mapper.LeadMapper;
import org.example.r2s_leadops.repository.CampainRepository;
import org.example.r2s_leadops.repository.CourseRepository;
import org.example.r2s_leadops.repository.LeadAssignmentRepository;
import org.example.r2s_leadops.repository.LeadOpportunityRepository;
import org.example.r2s_leadops.repository.LeadImportBatchRepository;
import org.example.r2s_leadops.repository.LeadRepository;
import org.example.r2s_leadops.repository.LeadScoreEventRepository;
import org.example.r2s_leadops.repository.LeadSourceRepository;
import org.example.r2s_leadops.repository.LeadStatusRepository;
import org.example.r2s_leadops.repository.UserRepository;
import org.example.r2s_leadops.repository.spec.LeadOpportunitySpecifications;
import org.example.r2s_leadops.service.LeadService;
import org.example.r2s_leadops.service.NotificationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Locale;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LeadServiceImp implements LeadService {
    private final UserRepository userRepository;
    private final JwtServiceImp jwtService;
    private final LeadOpportunityRepository leadRepository;
    private final LeadRepository personRepository;
    private final CourseRepository courseRepository;
    private final LeadSourceRepository sourceRepository;
    private final CampainRepository campaignRepository;
    private final LeadStatusRepository statusRepository;
    private final LeadAssignmentRepository assignmentRepository;
    private final NotificationService notificationService;
    private final LeadScoreEventRepository scoreEventRepository;
    private final LeadImportBatchRepository importBatchRepository;
    private final Validator validator;


    @Override
    @Transactional(readOnly = true)
    public PageResponse<List<LeadResponse>> getmyLeads(int page, int size, String search) {
        validatePage(page, size);
        Long userId = currentUserId().longValue();
        var spec = Specification
                .where(LeadOpportunitySpecifications.hasOwner(userId))
                .and(LeadOpportunitySpecifications.searchByPerson(search));
        var result = leadRepository.findAll(
                spec, PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "updatedAt")));

        return PageResponse.from(result, LeadMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<List<LeadResponse>> getLeads(int page, int size, String search) {
        validatePage(page, size);
        User user = currentUser();
        Specification<LeadOpportunity> spec = visibilityFilter(user)
                .and(LeadOpportunitySpecifications.searchByPerson(search));
        var result = leadRepository.findAll(spec,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "updatedAt")));
        return PageResponse.from(result, LeadMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<List<LeadResponse>> searchLeads(
            int page, int size, String search, LeadStage stage, LeadSourceEnum source, Long ownerId,
            Instant createdFrom, Instant createdTo, Instant followUpFrom, Instant followUpTo,
            Boolean closed, String sortBy, String sortDirection) {
        validatePage(page, size);
        validateDateRange(createdFrom, createdTo, "created");
        validateDateRange(followUpFrom, followUpTo, "follow-up");
        Specification<LeadOpportunity> spec = visibilityFilter(currentUser())
                .and(LeadOpportunitySpecifications.searchByPerson(search))
                .and(LeadOpportunitySpecifications.hasStage(stage))
                .and(LeadOpportunitySpecifications.hasSource(source))
                .and(LeadOpportunitySpecifications.hasOwner(ownerId))
                .and(LeadOpportunitySpecifications.createdBetween(createdFrom, createdTo))
                .and(LeadOpportunitySpecifications.followUpBetween(followUpFrom, followUpTo))
                .and(LeadOpportunitySpecifications.hasClosedState(closed));
        Page<LeadOpportunity> result = leadRepository.findAll(spec,
                PageRequest.of(page, size, resolveSort(sortBy, sortDirection)));
        return PageResponse.from(result, LeadMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public LeadResponse getLeadById(Long id) {
        LeadOpportunity opportunity = findOpportunity(id);
        if (!canAccess(opportunity, currentUser())) {
            throw new org.springframework.security.access.AccessDeniedException("Not allowed to access this lead");
        }
        return LeadMapper.toResponse(opportunity);
    }

    @Override
    @Transactional
    public LeadResponse createLead(CreateLeadRequest request) {
        var violations = validator.validate(request);
        if (!violations.isEmpty()) {
            throw new IllegalArgumentException(violations.iterator().next().getMessage());
        }
        Long courseId = request.getCourseId();
        if (courseId == null || courseId < 1 || courseId > Integer.MAX_VALUE) {
            throw new IllegalArgumentException("Course not found");
        }
        var course = courseRepository.findById(courseId.intValue())
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
        if (!"ACTIVE".equalsIgnoreCase(course.getStatus())) {
            throw new IllegalArgumentException("Cannot create a lead for an inactive course");
        }
        String normalizedPhone = normalizePhone(request.getPhone());
        Lead person = personRepository.findFirstByNormalizedPhone(normalizedPhone)
                .orElseGet(Lead::new);
        if (person.getId() != null
                && leadRepository.existsByLead_IdAndCourse_Id(person.getId(), course.getId())) {
            throw new IllegalArgumentException("This lead already has an opportunity for the selected course");
        }
        person.setFullName(request.getFullName().trim());
        person.setPhone(request.getPhone().trim());
        person.setNormalizedPhone(normalizedPhone);
        person.setEmail(normalizeNullable(request.getEmail()));
        person.setManychatId(request.getManychatId());
        person.setMessengerId(request.getMessengerId());
        person.setZaloUid(request.getZaloUid());
        if (person.getCreatedAt() == null) person.setCreatedAt(Instant.now());
        person.setUpdatedAt(Instant.now());
        person = personRepository.save(person);

        LeadOpportunity opportunity = new LeadOpportunity();
        opportunity.setLead(person);
        opportunity.setCourse(course);
        opportunity.setSource(resolveSource(request.getLeadSource()));
        opportunity.setCampaign(resolveCampaign(request.getCampaignCode()));
        opportunity.setStatus(statusRepository.findByCode(LeadStage.NEW)
                .orElseThrow(() -> new IllegalStateException("Lead status NEW is not configured")));
        opportunity.setCurrentLevel(request.getCurrentLevel());
        opportunity.setCareerGoal(request.getCareerGoal());
        opportunity.setPainPoint(request.getPainPoint());
        opportunity.setStartTimeline(request.getStartTimeline());
        opportunity.setPreferredChannel(request.getPreferredChannel());
        opportunity.setFitScore(0);
        opportunity.setEngagementScore(0);
        opportunity.setIntentScore(0);
        opportunity.setTotalScore(0);
        opportunity.setDoNotContact(Boolean.TRUE.equals(request.getDoNotContact()));
        opportunity.setCreatedAt(Instant.now());
        opportunity.setUpdatedAt(Instant.now());
        return LeadMapper.toResponse(leadRepository.save(opportunity));
    }

    @Override
    @Transactional
    public LeadResponse updateLead(Long id, LeadUpdateRequest request) {
        LeadOpportunity opportunity = findOpportunity(id);
        if (!canAccess(opportunity, currentUser())) {
            throw new org.springframework.security.access.AccessDeniedException("Not allowed to update this lead");
        }
        Lead person = opportunity.getLead();
        if (request.getFullName() != null) {
            if (request.getFullName().isBlank()) {
                throw new IllegalArgumentException("fullName cannot be blank");
            }
            person.setFullName(request.getFullName().trim());
        }
        if (request.getPhone() != null) {
            if (request.getPhone().isBlank()) {
                throw new IllegalArgumentException("phone cannot be blank");
            }
            person.setPhone(request.getPhone().trim());
            person.setNormalizedPhone(normalizePhone(request.getPhone()));
        }
        if (request.getEmail() != null) person.setEmail(normalizeNullable(request.getEmail()));
        if (request.getCareerGoal() != null) opportunity.setCareerGoal(request.getCareerGoal());
        if (request.getCurrentLevel() != null) opportunity.setCurrentLevel(request.getCurrentLevel());
        if (request.getDoNotContact() != null) opportunity.setDoNotContact(request.getDoNotContact());
        if (request.getPainPoint() != null) opportunity.setPainPoint(request.getPainPoint());
        if (request.getPreferredChannel() != null) opportunity.setPreferredChannel(request.getPreferredChannel());
        if (request.getStartTimeline() != null) opportunity.setStartTimeline(request.getStartTimeline());
        person.setUpdatedAt(Instant.now());
        opportunity.setUpdatedAt(Instant.now());
        personRepository.save(person);
        return LeadMapper.toResponse(leadRepository.save(opportunity));
    }

    @Override
    @Transactional
    public LeadResponse assignLead(Long id, AssignLeadRequest request) {
        LeadOpportunity opportunity = findOpportunity(id);
        User assignedBy = currentUser();
        User target = findAssignableUser(request.ownerId());
        recordAssignment(opportunity, target, assignedBy, request.note());
        return LeadMapper.toResponse(leadRepository.save(opportunity));
    }

    @Override
    @Transactional
    public BulkAssignmentResponse bulkAssignLeads(BulkAssignLeadsRequest request) {
        if (request.leadIds().size() > 500) {
            throw new IllegalArgumentException("A maximum of 500 leads can be assigned at once");
        }
        User assignedBy = currentUser();
        User target = findAssignableUser(request.ownerId());
        List<Long> assigned = new ArrayList<>();
        List<BulkAssignmentResponse.AssignmentFailure> failed = new ArrayList<>();
        for (Long id : request.leadIds()) {
            try {
                LeadOpportunity opportunity = findOpportunity(id);
                recordAssignment(opportunity, target, assignedBy, request.note());
                leadRepository.save(opportunity);
                assigned.add(id);
            } catch (ResourceNotFoundException exception) {
                failed.add(new BulkAssignmentResponse.AssignmentFailure(id, "Lead not found"));
            }
        }
        return new BulkAssignmentResponse(assigned, failed);
    }

    @Override
    @Transactional
    public LeadImportPreviewResponse previewLeadImport(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("CSV file must be non-empty and no larger than 5 MB");
        }
        String csv;
        try {
            csv = new String(file.getBytes(), java.nio.charset.StandardCharsets.UTF_8);
        } catch (java.io.IOException exception) {
            throw new IllegalArgumentException("Unable to read CSV file", exception);
        }
        List<Map<String, String>> records = parseCsv(csv);
        List<LeadImportPreviewResponse.RowResult> results = new ArrayList<>();
        int valid = 0;
        for (int i = 0; i < records.size(); i++) {
            String error = validateImportRow(records.get(i));
            if (error == null) {
                valid++;
                results.add(new LeadImportPreviewResponse.RowResult(i + 2, "VALID", null));
            } else {
                results.add(new LeadImportPreviewResponse.RowResult(i + 2, "SKIPPED", error));
            }
        }
        if (valid == 0) throw new IllegalArgumentException("CSV contains no valid lead rows");

        LeadImportBatch batch = new LeadImportBatch();
        batch.setId(UUID.randomUUID().toString());
        batch.setUploadedBy(currentUserId());
        batch.setCsvContent(csv);
        batch.setStatus("PENDING");
        batch.setExpiresAt(Instant.now().plus(java.time.Duration.ofHours(24)));
        importBatchRepository.save(batch);
        return new LeadImportPreviewResponse(batch.getId(), records.size(), valid,
                records.size() - valid, results);
    }

    @Override
    @Transactional
    public LeadImportResultResponse confirmLeadImport(ImportConfirmRequest request) {
        LeadImportBatch batch = importBatchRepository.findByIdForUpdate(request.importId())
                .orElseThrow(() -> new IllegalArgumentException("Import batch not found"));
        if (!batch.getUploadedBy().equals(currentUserId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Import batch belongs to another user");
        }
        if (!"PENDING".equals(batch.getStatus()) || batch.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Import batch is expired or already processed");
        }
        List<Map<String, String>> rows = parseCsv(batch.getCsvContent());
        int created = 0;
        int skipped = 0;
        int failed = 0;
        for (Map<String, String> row : rows) {
            String error = validateImportRow(row);
            if (error != null) {
                skipped++;
                continue;
            }
            try {
                createLead(toCreateLeadRequest(row));
                created++;
            } catch (IllegalArgumentException exception) {
                failed++;
            }
        }
        batch.setStatus("COMPLETED");
        importBatchRepository.save(batch);
        return new LeadImportResultResponse(batch.getId(), rows.size(), created, skipped, failed);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<List<LeadScoreEventResponse>> getScoreEvents(Long leadId, int page, int size) {
        validatePage(page, size);
        LeadOpportunity opportunity = findOpportunity(leadId);
        if (!canAccess(opportunity, currentUser())) {
            throw new org.springframework.security.access.AccessDeniedException("Not allowed to access this lead");
        }
        var events = scoreEventRepository.findByOpportunity_Id(
                opportunity.getId(), PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return PageResponse.from(events, this::toScoreResponse);
    }

    private LeadScoreEventResponse toScoreResponse(LeadScoreEvent event) {
        return new LeadScoreEventResponse(event.getId().longValue(),
                event.getOpportunity().getId().longValue(), event.getRuleCode(),
                event.getDescription(), event.getScoreChange(), event.getScoreAfter(), event.getCreatedAt());
    }

    private LeadOpportunity findOpportunity(Long id) {
        if (id == null || id < 1 || id > Integer.MAX_VALUE) {
            throw ResourceNotFoundException.leadNotFound(id);
        }
        return leadRepository.findById(id.intValue())
                .orElseThrow(() -> ResourceNotFoundException.leadNotFound(id));
    }

    private User currentUser() {
        Integer id = currentUserId();
        return userRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.userNotFound(id.longValue()));
    }

    private Integer currentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        Claims claims = jwtService.extractClaims(authentication);
        return jwtService.extractUserId(claims);
    }

    private Specification<LeadOpportunity> visibilityFilter(User user) {
        if (user.getRole().getCode() == UserRole.ADMIN) {
            return (root, query, cb) -> cb.conjunction();
        }
        if (user.getRole().getCode() == UserRole.MANAGER) {
            Integer organizationId = user.getOrganization() == null ? null : user.getOrganization().getId();
            return LeadOpportunitySpecifications.ownerInOrganization(organizationId);
        }
        return LeadOpportunitySpecifications.hasOwner(user.getId().longValue());
    }

    private boolean canAccess(LeadOpportunity opportunity, User user) {
        if (user.getRole().getCode() == UserRole.ADMIN) return true;
        if (user.getRole().getCode() == UserRole.MANAGER) {
            return user.getOrganization() != null
                    && opportunity.getAssignedUser() != null
                    && opportunity.getAssignedUser().getOrganization() != null
                    && user.getOrganization().getId().equals(
                    opportunity.getAssignedUser().getOrganization().getId());
        }
        return opportunity.getAssignedUser() != null
                && opportunity.getAssignedUser().getId().equals(user.getId());
    }

    private User findAssignableUser(Long userId) {
        if (userId == null || userId < 1 || userId > Integer.MAX_VALUE) {
            throw ResourceNotFoundException.userNotFound(userId);
        }
        User user = userRepository.findById(userId.intValue())
                .orElseThrow(() -> ResourceNotFoundException.userNotFound(userId));
        if (user.getStatus() != UserStatus.ACTIVE || user.getRole().getCode() != UserRole.STAFF) {
            throw new IllegalArgumentException("Lead owner must be an active STAFF user");
        }
        User actor = currentUser();
        if (actor.getRole().getCode() == UserRole.MANAGER
                && (actor.getOrganization() == null || user.getOrganization() == null
                || !actor.getOrganization().getId().equals(user.getOrganization().getId()))) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Managers can only assign leads within their organization");
        }
        return user;
    }

    private void recordAssignment(LeadOpportunity opportunity, User target, User assignedBy, String note) {
        User previousOwner = opportunity.getAssignedUser();
        LeadAssignment assignment = new LeadAssignment();
        assignment.setOpportunity(opportunity);
        assignment.setAssignedFrom(opportunity.getAssignedUser());
        assignment.setAssignedTo(target);
        assignment.setAssignedBy(assignedBy);
        assignment.setReason(note);
        assignment.setAssignedAt(Instant.now());
        assignmentRepository.save(assignment);
        opportunity.setAssignedUser(target);
        if (previousOwner == null || !previousOwner.getId().equals(target.getId())) {
            notificationService.notifyUser(
                    target,
                    NotificationType.LEAD_ASSIGNED,
                    "Lead mới được giao",
                    "Lead " + opportunity.getLead().getFullName() + " đã được giao cho bạn.",
                    NotificationReferenceType.LEAD,
                    opportunity.getId());
        }
        opportunity.setUpdatedAt(Instant.now());
    }

    private org.example.r2s_leadops.entity.LeadSource resolveSource(String value) {
        if (value == null || value.isBlank())         return null;
        try {
            LeadSourceEnum code = LeadSourceEnum.valueOf(value.trim().toUpperCase(Locale.ROOT));
            return sourceRepository.findByCode(code)
                    .orElseThrow(() -> new IllegalStateException("Lead source is not configured: " + code));
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Unknown lead source: " + value, exception);
        }
    }

    private org.example.r2s_leadops.entity.Campaign resolveCampaign(String code) {
        if (code == null || code.isBlank()) return null;
        return campaignRepository.findByCode(code.trim())
                .orElseThrow(() -> new IllegalArgumentException("Campaign not found"));
    }

    private String normalizePhone(String phone) {
        String normalized = phone.replaceAll("[^0-9+]", "");
        if (normalized.isBlank()) throw new IllegalArgumentException("Phone number is invalid");
        return normalized;
    }

    private String normalizeNullable(String value) {
        return value == null || value.isBlank() ? null : value.trim().toLowerCase(Locale.ROOT);
    }

    private Sort resolveSort(String sortBy, String sortDirection) {
        String property = sortBy == null || sortBy.isBlank() ? "updatedAt" : sortBy;
        if (!List.of("createdAt", "updatedAt", "totalScore", "nextActionAt").contains(property)) {
            throw new IllegalArgumentException("Unsupported sortBy field");
        }
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDirection)
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        if (sortDirection != null && !sortDirection.isBlank()
                && !"asc".equalsIgnoreCase(sortDirection) && !"desc".equalsIgnoreCase(sortDirection)) {
            throw new IllegalArgumentException("sortDirection must be asc or desc");
        }
        return Sort.by(direction, property);
    }

    private void validatePage(int page, int size) {
        if (page < 0 || size < 1 || size > 200) {
            throw new IllegalArgumentException("Page must be non-negative and size must be between 1 and 200");
        }
    }

    private void validateDateRange(Instant from, Instant to, String field) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new IllegalArgumentException(field + " start must be before or equal to end");
        }
    }

    private List<Map<String, String>> parseCsv(String content) {
        List<List<String>> records = new ArrayList<>();
        List<String> row = new ArrayList<>();
        StringBuilder field = new StringBuilder();
        boolean quoted = false;
        for (int i = 0; i < content.length(); i++) {
            char current = content.charAt(i);
            if (current == '"') {
                if (quoted && i + 1 < content.length() && content.charAt(i + 1) == '"') {
                    field.append('"');
                    i++;
                } else {
                    quoted = !quoted;
                }
            } else if (current == ',' && !quoted) {
                row.add(field.toString().trim());
                field.setLength(0);
            } else if ((current == '\n' || current == '\r') && !quoted) {
                if (current == '\r' && i + 1 < content.length() && content.charAt(i + 1) == '\n') i++;
                row.add(field.toString().trim());
                field.setLength(0);
                if (row.stream().anyMatch(value -> !value.isBlank())) records.add(row);
                row = new ArrayList<>();
            } else {
                field.append(current);
            }
        }
        if (quoted) throw new IllegalArgumentException("CSV contains an unclosed quoted field");
        if (field.length() > 0 || !row.isEmpty()) {
            row.add(field.toString().trim());
            if (row.stream().anyMatch(value -> !value.isBlank())) records.add(row);
        }
        if (records.isEmpty()) throw new IllegalArgumentException("CSV file has no header");
        List<String> headers = records.remove(0).stream()
                .map(value -> value.replace("\uFEFF", "").trim().toLowerCase(Locale.ROOT))
                .toList();
        if (!headers.containsAll(List.of("fullname", "phone", "courseid"))) {
            throw new IllegalArgumentException("CSV must include fullName, phone and courseId columns");
        }
        if (headers.stream().distinct().count() != headers.size()) {
            throw new IllegalArgumentException("CSV column names must be unique");
        }
        List<Map<String, String>> mapped = new ArrayList<>();
        for (List<String> values : records) {
            if (values.size() != headers.size()) {
                throw new IllegalArgumentException("CSV rows must contain the same number of columns as the header");
            }
            Map<String, String> entry = new LinkedHashMap<>();
            for (int i = 0; i < headers.size(); i++) {
                entry.put(headers.get(i), values.get(i));
            }
            mapped.add(entry);
        }
        return mapped;
    }

    private String validateImportRow(Map<String, String> row) {
        if (blank(row.get("fullname")) || blank(row.get("phone"))) {
            return "fullName and phone are required";
        }
        if (row.get("fullname").length() > 100 || row.get("phone").length() > 20) {
            return "fullName or phone exceeds maximum length";
        }
        String normalizedPhone;
        try {
            normalizedPhone = normalizePhone(row.get("phone"));
        } catch (IllegalArgumentException exception) {
            return "phone is invalid";
        }
        int courseId;
        try {
            long parsedCourseId = Long.parseLong(row.get("courseid"));
            if (parsedCourseId < 1 || parsedCourseId > Integer.MAX_VALUE) {
                return "courseId does not exist";
            }
            courseId = (int) parsedCourseId;
            if (!courseRepository.existsById(courseId)) return "courseId does not exist";
        } catch (NumberFormatException exception) {
            return "courseId must be a positive number";
        }
        String source = row.get("leadsource");
        if (!blank(source)) {
            try {
                LeadSourceEnum code = LeadSourceEnum.valueOf(source.trim().toUpperCase(Locale.ROOT));
                if (sourceRepository.findByCode(code).isEmpty()) return "leadSource is not configured";
            } catch (IllegalArgumentException exception) {
                return "leadSource is not supported";
            }
        }
        String campaignCode = row.get("campaigncode");
        if (!blank(campaignCode) && campaignRepository.findByCode(campaignCode.trim()).isEmpty()) {
            return "campaignCode does not exist";
        }
        if (leadRepository.existsByLead_NormalizedPhoneAndCourse_Id(normalizedPhone, courseId)) {
            return "Lead already exists for the selected course";
        }
        var violations = validator.validate(toCreateLeadRequest(row));
        return violations.isEmpty() ? null : violations.iterator().next().getMessage();
    }

    private CreateLeadRequest toCreateLeadRequest(Map<String, String> row) {
        return CreateLeadRequest.builder()
                .fullName(row.get("fullname"))
                .phone(row.get("phone"))
                .email(row.get("email"))
                .courseId(Long.parseLong(row.get("courseid")))
                .leadSource(row.get("leadsource"))
                .campaignCode(row.get("campaigncode"))
                .manychatId(row.get("manychatid"))
                .messengerId(row.get("messengerid"))
                .zaloUid(row.get("zalouid"))
                .currentLevel(row.get("currentlevel"))
                .careerGoal(row.get("careergoal"))
                .painPoint(row.get("painpoint"))
                .startTimeline(row.get("starttimeline"))
                .preferredChannel(row.get("preferredchannel"))
                .build();
    }

    private boolean blank(String value) {
        return value == null || value.isBlank();
    }

    @Scheduled(fixedDelay = 3600000)
    @Transactional
    public void cleanupExpiredImports() {
        importBatchRepository.deleteByExpiresAtBefore(Instant.now());
    }

}
