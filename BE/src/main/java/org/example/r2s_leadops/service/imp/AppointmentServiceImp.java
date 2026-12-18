package org.example.r2s_leadops.service.imp;

import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.*;
import org.example.r2s_leadops.DTO.response.AppointmentResponse;
import org.example.r2s_leadops.constant.enumarate.AppointmentStatus;
import org.example.r2s_leadops.constant.enumarate.AppointmentResult;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.example.r2s_leadops.constant.enumarate.NotificationReferenceType;
import org.example.r2s_leadops.constant.enumarate.NotificationType;
import org.example.r2s_leadops.entity.Appointment;
import org.example.r2s_leadops.entity.LeadOpportunity;
import org.example.r2s_leadops.entity.User;
import org.example.r2s_leadops.entity.LeadStatus;
import org.example.r2s_leadops.entity.LeadScoreEvent;
import org.example.r2s_leadops.entity.LeadScoreRule;
import org.example.r2s_leadops.repository.AppointmentRepository;
import org.example.r2s_leadops.repository.LeadOpportunityRepository;
import org.example.r2s_leadops.repository.LeadScoreEventRepository;
import org.example.r2s_leadops.repository.LeadScoreRuleRepository;
import org.example.r2s_leadops.repository.LeadStatusRepository;
import org.example.r2s_leadops.service.AppointmentService;
import org.example.r2s_leadops.service.NotificationService;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentServiceImp implements AppointmentService {
    private final AppointmentRepository appointmentRepository;
    private final LeadOpportunityRepository opportunityRepository;
    private final LeadScoreRuleRepository scoreRuleRepository;
    private final LeadScoreEventRepository scoreEventRepository;
    private final LeadStatusRepository statusRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public AppointmentResponse create(Integer leadId, CreateAppointmentRequest request) {
        LeadOpportunity opportunity = getOpportunity(leadId);
        User owner = getCurrentUser();
        validateTime(request.getAppointmentAt());

        Appointment appointment = new Appointment();
        appointment.setOpportunity(opportunity);
        appointment.setAssignedUser(owner);
        appointment.setTitle(request.getTitle().trim());
        appointment.setAppointmentAt(request.getAppointmentAt());
        appointment.setDurationMinutes(request.getDurationMinutes());
        appointment.setChannel(request.getChannel());
        appointment.setStatus(AppointmentStatus.SCHEDULED);
        appointment.setNote(normalize(request.getNote()));
        appointment.setCreatedAt(Instant.now());
        appointment.setUpdatedAt(Instant.now());
        Appointment saved = appointmentRepository.save(appointment);
        notifyLeadOwnerWhenDifferent(saved, owner, NotificationType.APPOINTMENT_CREATED, "Lịch hẹn mới");
        return toResponse(saved);
    }

    @Override
    public PageResponse<List<AppointmentResponse>> getByLead(Integer leadId, Pageable pageable) {
        LeadOpportunity opportunity = getOpportunity(leadId);
        var page = appointmentRepository.findByOpportunity_Id(opportunity.getId(), pageable);
        return PageResponse.from(page, this::toResponse);
    }

    @Override
    public PageResponse<List<AppointmentResponse>> getMy(Pageable pageable) {
        User owner = getCurrentUser();
        var page = appointmentRepository.findByAssignedUser_Id(owner.getId(), pageable);
        return PageResponse.from(page, this::toResponse);
    }

    @Override
    public AppointmentResponse getById(Integer appointmentId) {
        return toResponse(getAppointment(appointmentId));
    }

    @Override
    @Transactional
    public AppointmentResponse update(Integer appointmentId, CreateAppointmentRequest request) {
        Appointment appointment = getOwnedAppointment(appointmentId);
        validateTime(request.getAppointmentAt());
        appointment.setTitle(request.getTitle().trim());
        appointment.setAppointmentAt(request.getAppointmentAt());
        appointment.setDurationMinutes(request.getDurationMinutes());
        appointment.setChannel(request.getChannel());
        appointment.setNote(normalize(request.getNote()));
        appointment.setUpdatedAt(Instant.now());
        Appointment saved = appointmentRepository.save(appointment);
        notifyAppointmentOwnerWhenDifferent(saved, NotificationType.APPOINTMENT_UPDATED, "Lịch hẹn đã thay đổi");
        return toResponse(saved);
    }

    @Override
    @Transactional
    public AppointmentResponse cancel(Integer appointmentId, CancelAppointmentRequest request) {
        Appointment appointment = getOwnedAppointment(appointmentId);
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setCancelReason(request.getReason().trim());
        appointment.setUpdatedAt(Instant.now());
        Appointment saved = appointmentRepository.save(appointment);
        notifyAppointmentOwnerWhenDifferent(saved, NotificationType.APPOINTMENT_CANCELLED, "Lịch hẹn đã bị hủy");
        return toResponse(saved);
    }

    @Override
    @Transactional
    public AppointmentResponse complete(Integer appointmentId, CompleteAppointmentRequest request) {
        Appointment appointment = getOwnedAppointment(appointmentId);
        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot complete a cancelled appointment");
        }
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment.setResult(mapRuleToAppointmentResult(request.getRuleCode()));
        appointment.setNote(normalize(request.getNote()));
        appointment.setUpdatedAt(Instant.now());
        appointmentRepository.save(appointment);
        notifyAppointmentOwnerWhenDifferent(appointment, NotificationType.APPOINTMENT_COMPLETED, "Lịch hẹn đã hoàn tất");

        applyLeadScoreRule(appointment, request.getRuleCode(), request.getNote());
        createNextAppointment(appointment, request);
        return toResponse(appointment);
    }

    private AppointmentResult mapRuleToAppointmentResult(String ruleCode) {
        if (ruleCode == null) return AppointmentResult.OTHER;
        return switch (ruleCode) {
            case "ACTIVITY_RESPONDED", "ACTIVITY_QUOTE_REQUEST",
                 "ACTIVITY_CONSULTATION", "ACTIVITY_REGISTERED_PAID",
                 "ACTIVITY_QUOTE_SENT" -> AppointmentResult.SUCCESS;
            case "ACTIVITY_NOT_FIT", "ACTIVITY_REJECTED",
                 "ACTIVITY_INSUFFICIENT_BUDGET", "ACTIVITY_CHOSE_COMPETITOR" -> AppointmentResult.NOT_INTERESTED;
            case "ACTIVITY_APPOINTMENT", "ACTIVITY_INACTIVE_7D" -> AppointmentResult.CALLBACK;
            default -> AppointmentResult.OTHER;
        };
    }

    private void applyLeadScoreRule(Appointment appointment, String ruleCode, String note) {
        LeadScoreRule rule = scoreRuleRepository.findByRuleCodeAndActiveTrue(ruleCode)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Lead score rule not found or inactive"));

        LeadOpportunity opportunity = appointment.getOpportunity();
        int current = opportunity.getTotalScore() == null ? 20 : opportunity.getTotalScore();
        int scoreAfter = Math.max(0, Math.min(100, current + rule.getScoreChange()));
        opportunity.setTotalScore(scoreAfter);

        if (rule.getFixedStage() != null) {
            LeadStatus status = statusRepository.findByCode(rule.getFixedStage())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT,
                            "Lead status " + rule.getFixedStage() + " not found"));
            opportunity.setStatus(status);
        } else {
            LeadStatus status = statusRepository.findByCode(thresholdStage(scoreAfter))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT,
                            "Lead status not found"));
            opportunity.setStatus(status);
        }
        opportunity.setUpdatedAt(Instant.now());
        opportunityRepository.save(opportunity);

        LeadScoreEvent event = new LeadScoreEvent();
        event.setOpportunity(opportunity);
        event.setScoreType("TOTAL");
        event.setRuleCode(rule.getRuleCode());
        event.setDescription(rule.getDescription()
                + (normalize(note) == null ? "" : ": " + normalize(note)));
        event.setScoreChange(rule.getScoreChange());
        event.setScoreAfter(scoreAfter);
        event.setCreatedAt(Instant.now());
        scoreEventRepository.save(event);
    }

    private LeadStage thresholdStage(int score) {
        if (score <= 0) return LeadStage.LOST;
        if (score < 40) return LeadStage.NURTURE;
        if (score < 70) return LeadStage.WARM;
        return LeadStage.HOT;
    }

    private void createNextAppointment(Appointment completed, CompleteAppointmentRequest request) {
        if (request.getNextAppointmentAt() == null) return;
        validateTime(request.getNextAppointmentAt());

        Appointment next = new Appointment();
        next.setOpportunity(completed.getOpportunity());
        next.setAssignedUser(completed.getAssignedUser());
        next.setTitle(normalize(request.getNextAppointmentTitle()) == null
                ? "Lịch chăm sóc tiếp theo"
                : request.getNextAppointmentTitle().trim());
        next.setAppointmentAt(request.getNextAppointmentAt());
        next.setDurationMinutes(request.getNextAppointmentDurationMinutes() == null
                ? 30
                : request.getNextAppointmentDurationMinutes());
        if (next.getDurationMinutes() < 5 || next.getDurationMinutes() > 480) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "nextAppointmentDurationMinutes must be from 5 to 480");
        }
        next.setChannel(request.getNextAppointmentChannel() == null
                ? completed.getChannel()
                : request.getNextAppointmentChannel());
        next.setStatus(AppointmentStatus.SCHEDULED);
        next.setNote(normalize(request.getNote()));
        next.setCreatedAt(Instant.now());
        next.setUpdatedAt(Instant.now());
        appointmentRepository.save(next);
    }

    private void validateTime(Instant appointmentAt) {
        if (appointmentAt == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "appointmentAt is required");
        if (appointmentAt.isBefore(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "appointmentAt must be in the future");
        }
    }

    private LeadOpportunity getOpportunity(Integer leadId) {
        return opportunityRepository.findByLead_Id(leadId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead opportunity not found"));
    }

    private Appointment getOwnedAppointment(Integer appointmentId) {
        Appointment appointment = getAppointment(appointmentId);
        User owner = getCurrentUser();
        boolean isAdminOrManager = owner.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN")
                        || authority.getAuthority().equals("ROLE_MANAGER"));
        if (!isAdminOrManager
                && (appointment.getAssignedUser() == null
                || !appointment.getAssignedUser().getId().equals(owner.getId()))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed to access this appointment");
        }
        return appointment;
    }

    private Appointment getAppointment(Integer appointmentId) {
        return appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User user)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return user;
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private void notifyLeadOwnerWhenDifferent(
            Appointment appointment,
            User actor,
            NotificationType type,
            String title) {
        User leadOwner = appointment.getOpportunity().getAssignedUser();
        if (leadOwner == null || leadOwner.getId().equals(actor.getId())) return;
        notificationService.notifyUser(
                leadOwner,
                type,
                title,
                "Lead " + appointment.getOpportunity().getLead().getFullName() + ": " + appointment.getTitle(),
                NotificationReferenceType.APPOINTMENT,
                appointment.getId());
    }

    private void notifyAppointmentOwnerWhenDifferent(
            Appointment appointment,
            NotificationType type,
            String title) {
        User appointmentOwner = appointment.getAssignedUser();
        User actor = getCurrentUser();
        if (appointmentOwner == null || appointmentOwner.getId().equals(actor.getId())) return;
        notificationService.notifyUser(
                appointmentOwner,
                type,
                title,
                "Lead " + appointment.getOpportunity().getLead().getFullName() + ": " + appointment.getTitle(),
                NotificationReferenceType.APPOINTMENT,
                appointment.getId());
    }

    private AppointmentResponse toResponse(Appointment appointment) {
        User owner = appointment.getAssignedUser();
        return AppointmentResponse.builder()
                .id(appointment.getId())
                .leadId(appointment.getOpportunity().getLead().getId())
                .leadName(appointment.getOpportunity().getLead().getFullName())
                .ownerId(owner == null ? null : owner.getId())
                .ownerName(owner == null ? null : owner.getFullName())
                .title(appointment.getTitle())
                .appointmentAt(appointment.getAppointmentAt())
                .durationMinutes(appointment.getDurationMinutes())
                .channel(appointment.getChannel())
                .status(appointment.getStatus())
                .result(appointment.getResult())
                .note(appointment.getNote())
                .cancelReason(appointment.getCancelReason())
                .createdAt(appointment.getCreatedAt())
                .updatedAt(appointment.getUpdatedAt())
                .build();
    }
}
