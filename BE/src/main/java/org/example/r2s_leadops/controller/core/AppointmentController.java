package org.example.r2s_leadops.controller.core;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.CancelAppointmentRequest;
import org.example.r2s_leadops.DTO.request.CompleteAppointmentRequest;
import org.example.r2s_leadops.DTO.request.CreateAppointmentRequest;
import org.example.r2s_leadops.DTO.response.AppointmentResponse;
import org.example.r2s_leadops.DTO.response.LeadActivityResponse;
import org.example.r2s_leadops.service.AppointmentService;
import org.example.r2s_leadops.service.LeadActivityService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class AppointmentController {
    private final AppointmentService appointmentService;
    private final LeadActivityService leadActivityService;

    @PostMapping("/api/v1/leads/{leadId}/appointments")
    public ResponseEntity<AppointmentResponse> create(
            @PathVariable Integer leadId,
            @Valid @RequestBody CreateAppointmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(appointmentService.create(leadId, request));
    }

    @GetMapping("/api/v1/leads/{leadId}/appointments")
    public ResponseEntity<PageResponse<List<AppointmentResponse>>> getByLead(
            @PathVariable Integer leadId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "appointmentAt"));
        return ResponseEntity.ok(appointmentService.getByLead(leadId, pageable));
    }

    @GetMapping("/api/v1/appointments/my")
    public ResponseEntity<PageResponse<List<AppointmentResponse>>> getMy(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "appointmentAt"));
        return ResponseEntity.ok(appointmentService.getMy(pageable));
    }

    @GetMapping("/api/v1/appointments/{appointmentId}")
    public ResponseEntity<AppointmentResponse> getById(@PathVariable Integer appointmentId) {
        return ResponseEntity.ok(appointmentService.getById(appointmentId));
    }

    @PutMapping("/api/v1/appointments/{appointmentId}")
    public ResponseEntity<AppointmentResponse> update(
            @PathVariable Integer appointmentId,
            @Valid @RequestBody CreateAppointmentRequest request) {
        return ResponseEntity.ok(appointmentService.update(appointmentId, request));
    }

    @PatchMapping("/api/v1/appointments/{appointmentId}/cancel")
    public ResponseEntity<AppointmentResponse> cancel(
            @PathVariable Integer appointmentId,
            @Valid @RequestBody CancelAppointmentRequest request) {
        return ResponseEntity.ok(appointmentService.cancel(appointmentId, request));
    }

    @PatchMapping("/api/v1/appointments/{appointmentId}/complete")
    public ResponseEntity<AppointmentResponse> complete(
            @PathVariable Integer appointmentId,
            @Valid @RequestBody CompleteAppointmentRequest request) {
        return ResponseEntity.ok(appointmentService.complete(appointmentId, request));
    }

    @GetMapping("/api/v1/appointments/{appointmentId}/activities")
    public ResponseEntity<PageResponse<List<LeadActivityResponse>>> getActivities(
            @PathVariable Integer appointmentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "performedAt"));
        return ResponseEntity.ok(leadActivityService.getAppointmentActivities(appointmentId, pageable));
    }
}
