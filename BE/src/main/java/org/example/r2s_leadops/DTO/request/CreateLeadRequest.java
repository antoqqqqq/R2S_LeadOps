package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateLeadRequest {

    @NotBlank
    @Size(max = 100)
    private String fullName;

    @NotBlank
    @Size(max = 20)
    private String phone;

    @NotNull
    private Long courseId;

    @Email
    @Size(max = 100)
    private String email;

    @Size(max = 100)
    private String manychatId;
    @Size(max = 100)
    private String messengerId;
    @Size(max = 100)
    private String zaloUid;

    @Size(max = 50)
    private String leadSource;
    @Size(max = 50)
    private String campaignCode;

    @Size(max = 50)
    private String currentLevel;
    @Size(max = 1000)
    private String careerGoal;
    @Size(max = 1000)
    private String painPoint;
    @Size(max = 100)
    private String startTimeline;
    @Size(max = 100)
    private String preferredChannel;

    private Boolean doNotContact;
}
