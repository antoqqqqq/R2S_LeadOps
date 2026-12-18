package org.example.r2s_leadops.service;

import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.CancelAppointmentRequest;
import org.example.r2s_leadops.DTO.request.CompleteAppointmentRequest;
import org.example.r2s_leadops.DTO.request.CreateAppointmentRequest;
import org.example.r2s_leadops.DTO.response.AppointmentResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface AppointmentService {
    AppointmentResponse create(Integer leadId, CreateAppointmentRequest request);
    PageResponse<List<AppointmentResponse>> getByLead(Integer leadId, Pageable pageable);
    PageResponse<List<AppointmentResponse>> getMy(Pageable pageable);
    AppointmentResponse getById(Integer appointmentId);
    AppointmentResponse update(Integer appointmentId, CreateAppointmentRequest request);
    AppointmentResponse cancel(Integer appointmentId, CancelAppointmentRequest request);
    AppointmentResponse complete(Integer appointmentId, CompleteAppointmentRequest request);
}
