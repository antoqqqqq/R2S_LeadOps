package org.example.r2s_leadops.DTO.response;

import lombok.Builder;
import lombok.Getter;
import org.example.r2s_leadops.constant.enumarate.AppointmentChannel;
import org.example.r2s_leadops.constant.enumarate.AppointmentResult;
import org.example.r2s_leadops.constant.enumarate.AppointmentStatus;

import java.time.Instant;

@Getter
@Builder
public class AppointmentResponse {
    private Integer id;
    private Integer leadId;
    private String leadName;
    private Integer ownerId;
    private String ownerName;
    private String title;
    private Instant appointmentAt;
    private Integer durationMinutes;
    private AppointmentChannel channel;
    private AppointmentStatus status;
    private AppointmentResult result;
    private String note;
    private String cancelReason;
    private Instant createdAt;
    private Instant updatedAt;
}
