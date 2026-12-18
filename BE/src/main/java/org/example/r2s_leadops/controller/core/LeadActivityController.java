package org.example.r2s_leadops.controller.core;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.CreateActivityRequest;
import org.example.r2s_leadops.DTO.response.LeadActivityResponse;
import org.example.r2s_leadops.service.LeadActivityService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/leads")
@RequiredArgsConstructor
public class LeadActivityController {
    private final LeadActivityService leadActivityService;

    @GetMapping("/{leadId}/activities")
    public ResponseEntity<PageResponse<List<LeadActivityResponse>>> getLeadActivities(
            @PathVariable Integer leadId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "performedAt"));
        return ResponseEntity.ok(leadActivityService.getLeadActivities(leadId, pageable));
    }

    @PostMapping("/{leadId}/activities")
    public ResponseEntity<LeadActivityResponse> createLeadActivity(
            @PathVariable Integer leadId,
            @Valid @RequestBody CreateActivityRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leadActivityService.createLeadActivity(leadId, request));
    }

    @PutMapping("/{leadId}/activities/{activityId}")
    public ResponseEntity<LeadActivityResponse> updateLeadActivity(
            @PathVariable Integer leadId,
            @PathVariable Integer activityId,
            @Valid @RequestBody CreateActivityRequest request) {
        return ResponseEntity.ok(leadActivityService.updateLeadActivity(leadId, activityId, request));
    }
}
