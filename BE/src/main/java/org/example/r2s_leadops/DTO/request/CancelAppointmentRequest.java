package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CancelAppointmentRequest {
    @NotBlank
    @Size(max = 1000)
    private String reason;
}
