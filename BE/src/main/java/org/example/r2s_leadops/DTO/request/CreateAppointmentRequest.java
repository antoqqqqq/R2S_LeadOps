package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import org.example.r2s_leadops.constant.enumarate.AppointmentChannel;

import java.time.Instant;

@Data
public class CreateAppointmentRequest {
    @NotBlank
    @Size(max = 255)
    private String title;

    @NotNull
    private Instant appointmentAt;

    @Min(5)
    @Max(480)
    @NotNull
    private Integer durationMinutes = 30;

    @NotNull
    private AppointmentChannel channel;

    @Size(max = 2000)
    private String note;
}
