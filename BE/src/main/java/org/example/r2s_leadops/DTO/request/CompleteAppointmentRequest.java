package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import org.example.r2s_leadops.constant.enumarate.AppointmentChannel;

import java.time.Instant;

@Data
public class CompleteAppointmentRequest {
    @NotNull
    private String ruleCode;

    @Size(max = 2000)
    private String note;

    private Instant nextAppointmentAt;

    @Size(max = 255)
    private String nextAppointmentTitle;

    private Integer nextAppointmentDurationMinutes;

    private AppointmentChannel nextAppointmentChannel;
}
