package org.example.r2s_leadops.DTO.response;

import lombok.Builder;
import lombok.Getter;
import org.example.r2s_leadops.constant.enumarate.ActivityResult;
import org.example.r2s_leadops.constant.enumarate.ActivityType;

import java.time.Instant;

@Getter
@Builder
public class LeadActivityResponse {
    private Integer id;
    private Integer leadId;
    private Integer appointmentId;
    private ActivityType activityType;
    private ActivityResult result;
    private String content;
    private String nextAction;
    private Instant nextActionAt;
    private Integer createdBy;
    private String createdByName;
    private Instant createdAt;
}
