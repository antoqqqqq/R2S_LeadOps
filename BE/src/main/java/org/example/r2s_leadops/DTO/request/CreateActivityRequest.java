package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import org.example.r2s_leadops.constant.enumarate.ActivityResult;
import org.example.r2s_leadops.constant.enumarate.ActivityType;

import java.time.Instant;

@Data
public class CreateActivityRequest {
    @NotNull
    private ActivityType activityType;
    private ActivityResult result;

    @NotBlank
    @Size(max = 2000)
    private String content;

    @Size(max = 2000)
    private String nextAction;

    private Instant nextActionAt;

    private Integer appointmentId;
}
