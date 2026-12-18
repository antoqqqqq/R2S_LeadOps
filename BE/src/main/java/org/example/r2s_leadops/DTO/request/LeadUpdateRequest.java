package org.example.r2s_leadops.DTO.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeadUpdateRequest {

    @Size(max = 1000)
    private String careerGoal;

    @Size(max = 50)
    private String currentLevel;

    private Boolean doNotContact;

    @Email(message = "Email không hợp lệ")
    @Size(max = 100)
    private String email;

    @Size(max = 100, message = "fullName tối đa 100 ký tự")
    private String fullName;

    @Size(max = 1000)
    private String painPoint;

    @Size(max = 20, message = "phone tối đa 20 ký tự")
    private String phone;

    @Size(max = 100)
    private String preferredChannel;

    @Size(max = 100)
    private String startTimeline;
}