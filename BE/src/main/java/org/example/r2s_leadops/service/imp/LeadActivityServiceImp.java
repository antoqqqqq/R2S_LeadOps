package org.example.r2s_leadops.service.imp;

import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.CreateActivityRequest;
import org.example.r2s_leadops.DTO.response.LeadActivityResponse;
import org.example.r2s_leadops.constant.enumarate.ActivityResult;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.example.r2s_leadops.entity.*;
import org.example.r2s_leadops.repository.*;
import org.example.r2s_leadops.service.LeadActivityService;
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
public class LeadActivityServiceImp implements LeadActivityService {
    private final LeadOpportunityRepository opportunityRepository;
    private final LeadActivityRepository activityRepository;
    private final LeadStatusRepository statusRepository;
    private final LeadScoreEventRepository scoreEventRepository;
    private final LeadScoreRuleRepository scoreRuleRepository;
    private final AppointmentRepository appointmentRepository;

    @Override
    public PageResponse<List<LeadActivityResponse>> getLeadActivities(Integer leadId, Pageable pageable) {
        LeadOpportunity opportunity = getOpportunity(leadId);
        var page = activityRepository.findByOpportunity_Id(opportunity.getId(), pageable);
        return PageResponse.from(page, this::toResponse);
    }

    @Override
    public PageResponse<List<LeadActivityResponse>> getAppointmentActivities(Integer appointmentId, Pageable pageable) {
        appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        var page = activityRepository.findByAppointment_Id(appointmentId, pageable);
        return PageResponse.from(page, this::toResponse);
    }

    @Override
    @Transactional
    public LeadActivityResponse createLeadActivity(Integer leadId, CreateActivityRequest request) {
        LeadOpportunity opportunity = getOpportunity(leadId);
        LeadStatus oldStatus = opportunity.getStatus();

        if ((opportunity.getTotalScore() == null || opportunity.getTotalScore() == 0)
                && activityRepository.countByOpportunity_Id(opportunity.getId()) == 0) {
            int initialScore = getRuleChange("INITIAL_SCORE", 20);
            opportunity.setTotalScore(initialScore);
            saveScoreEvent(opportunity, "INITIAL_SCORE", "Điểm khởi tạo", initialScore);
        }

        LeadActivity activity = new LeadActivity();
        activity.setOpportunity(opportunity);
        activity.setActivityType(request.getActivityType());
        activity.setResult(request.getResult());
        activity.setContent(request.getContent().trim());
        activity.setNextAction(normalize(request.getNextAction()));
        activity.setNextActionAt(request.getNextActionAt());
        if (request.getAppointmentId() != null) {
            Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
            if (!appointment.getOpportunity().getId().equals(opportunity.getId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Appointment does not belong to this Lead");
            }
            activity.setAppointment(appointment);
        }
        activity.setPerformedBy(getCurrentUser());
        activity.setPerformedAt(Instant.now());
        activity.setOldStatus(oldStatus);

        int scoreChange = scoreChange(request.getResult());
        LeadStage stage = applyScoreAndStage(opportunity, scoreChange, request.getResult());
        activity.setNewStatus(opportunity.getStatus());

        opportunity.setLastActivityAt(Instant.now());
        opportunity.setNextActionAt(request.getNextActionAt());
        opportunity.setUpdatedAt(Instant.now());
        opportunityRepository.save(opportunity);

        LeadActivity saved = activityRepository.save(activity);
        saveScoreEvent(opportunity, ruleCode(request.getResult()), ruleDescription(request.getResult()), scoreChange);

        return toResponse(saved);
    }

    @Override
    @Transactional
    public LeadActivityResponse updateLeadActivity(Integer leadId, Integer activityId, CreateActivityRequest request) {
        LeadOpportunity opportunity = getOpportunity(leadId);
        LeadActivity activity = activityRepository.findById(activityId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Activity not found"));
        if (!activity.getOpportunity().getId().equals(opportunity.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Activity does not belong to this Lead");
        }

        int currentScore = opportunity.getTotalScore() == null ? 20 : opportunity.getTotalScore();
        int reversedOldChange = -scoreChange(activity.getResult());
        int scoreAfterReverse = Math.max(0, Math.min(100, currentScore + reversedOldChange));
        opportunity.setTotalScore(scoreAfterReverse);
        int oldChange = scoreChange(activity.getResult());

        activity.setActivityType(request.getActivityType());
        activity.setResult(request.getResult());
        activity.setContent(request.getContent().trim());
        activity.setNextAction(normalize(request.getNextAction()));
        activity.setNextActionAt(request.getNextActionAt());
        if (request.getAppointmentId() != null) {
            Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
            if (!appointment.getOpportunity().getId().equals(opportunity.getId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Appointment does not belong to this Lead");
            }
            activity.setAppointment(appointment);
        } else {
            activity.setAppointment(null);
        }

        LeadStatus oldStatus = activity.getOldStatus();
        activity.setOldStatus(oldStatus == null ? opportunity.getStatus() : oldStatus);
        int newChange = scoreChange(request.getResult());
        applyScoreAndStage(opportunity, newChange, request.getResult());
        activity.setNewStatus(opportunity.getStatus());

        opportunity.setLastActivityAt(Instant.now());
        opportunity.setNextActionAt(request.getNextActionAt());
        opportunity.setUpdatedAt(Instant.now());
        opportunityRepository.save(opportunity);
        int netChange = newChange - oldChange;
        saveScoreEvent(opportunity, "ACTIVITY_UPDATE", "Cập nhật kết quả Activity", netChange);
        return toResponse(activityRepository.save(activity));
    }

    private LeadOpportunity getOpportunity(Integer leadId) {
        return opportunityRepository.findByLead_Id(leadId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead opportunity not found"));
    }

    private LeadStage applyScoreAndStage(LeadOpportunity opportunity, int scoreChange, ActivityResult result) {
        int current = opportunity.getTotalScore() == null ? 20 : opportunity.getTotalScore();
        int score = Math.max(0, Math.min(100, current + scoreChange));
        opportunity.setTotalScore(score);

        LeadStage stage = stageForResult(result, score);
        LeadStatus status = statusRepository.findByCode(stage)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT,
                        "Lead status " + stage + " not found"));
        opportunity.setStatus(status);
        return stage;
    }

    private LeadStage stageForResult(ActivityResult result, int score) {
        if (result == null) return thresholdStage(score);
        LeadScoreRule rule = scoreRuleRepository.findByRuleCodeAndActiveTrue(ruleCode(result)).orElse(null);
        if (rule != null && rule.getFixedStage() != null) {
            return rule.getFixedStage();
        }
        return switch (result) {
            case NO_ANSWER, UNREACHABLE -> score <= 0 ? LeadStage.LOST : thresholdStage(score);
            case NO_RESPONSE_7D -> score <= 0 ? LeadStage.LOST : thresholdStage(score);
            default -> thresholdStage(score);
        };
    }

    private LeadStage thresholdStage(int score) {
        if (score <= 0) return LeadStage.LOST;
        if (score < 40) return LeadStage.NURTURE;
        if (score < 70) return LeadStage.WARM;
        return LeadStage.HOT;
    }

    private int scoreChange(ActivityResult result) {
        if (result == null) return getRuleChange("ACTIVITY_OTHER", 0);
        int fallback = switch (result) {
            case CONNECTED -> 10;
            case RESPONDED -> 5;
            case CALLBACK -> 15;
            case INTERESTED, REQUEST_QUOTE, CONSULTATION_ATTENDED -> 20;
            case NO_ANSWER, UNREACHABLE -> -50;
            case NO_RESPONSE_7D -> -5;
            default -> 0;
        };
        return getRuleChange(ruleCode(result), fallback);
    }

    private int getRuleChange(String code, int fallback) {
        return scoreRuleRepository.findByRuleCodeAndActiveTrue(code)
                .map(LeadScoreRule::getScoreChange)
                .orElse(fallback);
    }

    private String ruleCode(ActivityResult result) {
        if (result == null) return "ACTIVITY_OTHER";
        return switch (result) {
            case CONNECTED -> "ACTIVITY_CONTACTED";
            case RESPONDED, INTERESTED -> "ACTIVITY_RESPONDED";
            case CALLBACK -> "ACTIVITY_APPOINTMENT";
            case REQUEST_QUOTE -> "ACTIVITY_QUOTE_REQUEST";
            case CONSULTATION_ATTENDED -> "ACTIVITY_CONSULTATION";
            case QUOTE_SENT, SUCCESS -> "ACTIVITY_QUOTE_SENT";
            case REGISTERED_PAID -> "ACTIVITY_REGISTERED_PAID";
            case NO_ANSWER, UNREACHABLE -> "ACTIVITY_UNREACHABLE";
            case NO_RESPONSE_7D -> "ACTIVITY_INACTIVE_7D";
            case NOT_INTERESTED, FAILED, REFUSED -> "ACTIVITY_REJECTED";
            case INSUFFICIENT_BUDGET -> "ACTIVITY_INSUFFICIENT_BUDGET";
            case CHOSE_COMPETITOR -> "ACTIVITY_CHOSE_COMPETITOR";
            case NOT_FIT -> "ACTIVITY_NOT_FIT";
            default -> "ACTIVITY_OTHER";
        };
    }

    private String ruleDescription(ActivityResult result) {
        if (result == null) return "Khác";
        return switch (result) {
            case CONNECTED -> "Liên hệ được";
            case RESPONDED, INTERESTED -> "Khách phản hồi";
            case CALLBACK -> "Hẹn lịch tư vấn";
            case REQUEST_QUOTE -> "Yêu cầu báo giá/tư vấn";
            case CONSULTATION_ATTENDED -> "Tham gia tư vấn/demo";
            case QUOTE_SENT, SUCCESS -> "Đã gửi báo giá";
            case REGISTERED_PAID -> "Đã đăng ký/thanh toán";
            case NO_ANSWER, UNREACHABLE -> "Không liên hệ được";
            case NO_RESPONSE_7D -> "Không phản hồi quá 7 ngày";
            case NOT_INTERESTED, FAILED, REFUSED -> "Từ chối";
            case INSUFFICIENT_BUDGET -> "Không đủ ngân sách";
            case CHOSE_COMPETITOR -> "Chọn đối thủ";
            case NOT_FIT -> "Không phù hợp";
            default -> "Khác";
        };
    }

    private void saveScoreEvent(LeadOpportunity opportunity, String ruleCode, String description, int scoreChange) {
        LeadScoreEvent event = new LeadScoreEvent();
        event.setOpportunity(opportunity);
        event.setScoreType("TOTAL");
        event.setRuleCode(ruleCode);
        event.setDescription(description);
        event.setScoreChange(scoreChange);
        event.setScoreAfter(opportunity.getTotalScore());
        event.setCreatedAt(Instant.now());
        scoreEventRepository.save(event);
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User user)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return user;
    }

    private LeadActivityResponse toResponse(LeadActivity activity) {
        User performer = activity.getPerformedBy();
        return LeadActivityResponse.builder()
                .id(activity.getId())
                .leadId(activity.getOpportunity().getLead().getId())
                .appointmentId(activity.getAppointment() == null ? null : activity.getAppointment().getId())
                .activityType(activity.getActivityType())
                .result(activity.getResult())
                .content(activity.getContent())
                .nextAction(activity.getNextAction())
                .nextActionAt(activity.getNextActionAt())
                .createdBy(performer == null ? null : performer.getId())
                .createdByName(performer == null ? null : performer.getFullName())
                .createdAt(activity.getPerformedAt())
                .build();
    }
}
