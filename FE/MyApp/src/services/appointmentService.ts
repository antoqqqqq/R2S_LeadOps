import { apiRequest, jsonBody } from './apiClient';
import type {
  ApiAppointmentChannel,
  ApiAppointmentData,
  ApiAppointmentResult,
  ApiAppointmentStatus,
  ApiPage,
  ApiLeadScoreRule,
} from '../types/api';
import type { Lead } from '../types/lead';

export type AppointmentInput = {
  title: string;
  appointmentAt: string;
  durationMinutes: number;
  channel: ApiAppointmentChannel;
  note?: string;
};

export type DemoAppointment = {
  id: string;
  leadId: string;
  leadName: string;
  title: string;
  appointmentAt: string;
  durationMinutes: number;
  channel: ApiAppointmentChannel;
  note?: string;
  ownerName: string;
  status: ApiAppointmentStatus;
  result?: ApiAppointmentResult;
  cancelReason?: string;
};

function mapAppointment(data: ApiAppointmentData): DemoAppointment {
  return {
    id: String(data.id),
    leadId: String(data.leadId),
    leadName: data.leadName,
    title: data.title,
    appointmentAt: data.appointmentAt,
    durationMinutes: data.durationMinutes,
    channel: data.channel,
    note: data.note ?? undefined,
    ownerName: data.ownerName,
    status: data.status,
    result: data.result ?? undefined,
    cancelReason: data.cancelReason ?? undefined,
  };
}

function validateAppointment(input: AppointmentInput) {
  if (!input.title.trim()) throw new Error('Vui lòng nhập tiêu đề lịch hẹn.');
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 5 || input.durationMinutes > 480) {
    throw new Error('Thời lượng phải từ 5 đến 480 phút.');
  }
  if (Number.isNaN(new Date(input.appointmentAt).getTime())) throw new Error('Thời gian lịch hẹn không hợp lệ.');
  if (input.note && input.note.length > 2000) throw new Error('Ghi chú không được vượt quá 2.000 ký tự.');
}

export async function getAppointments() {
  const response = await apiRequest<ApiPage<ApiAppointmentData>>('/appointments/my?page=0&size=100');
  return response.content.map(mapAppointment);
}

export async function getAppointmentsByLead(leadId: string) {
  const response = await apiRequest<ApiPage<ApiAppointmentData>>(
    `/leads/${leadId}/appointments?page=0&size=100`,
  );
  return response.content.map(mapAppointment);
}

export async function getAppointmentById(id: string) {
  const response = await apiRequest<ApiAppointmentData>(`/appointments/${id}`);
  return mapAppointment(response);
}

export async function getLeadScoreRules() {
  return apiRequest<ApiLeadScoreRule[]>('/lead-score-rules');
}

export async function createAppointment(lead: Lead, _ownerName: string, input: AppointmentInput) {
  validateAppointment(input);
  const response = await apiRequest<ApiAppointmentData>(`/leads/${lead.id}/appointments`, {
    method: 'POST',
    ...jsonBody(input),
  });
  return mapAppointment(response);
}

export async function updateAppointment(id: string, input: AppointmentInput) {
  validateAppointment(input);
  const response = await apiRequest<ApiAppointmentData>(`/appointments/${id}`, {
    method: 'PUT',
    ...jsonBody(input),
  });
  return mapAppointment(response);
}

export async function completeAppointment(
  id: string,
  ruleCode: string,
  note?: string,
  nextAppointment?: {
    appointmentAt: string;
    title: string;
    durationMinutes: number;
    channel: ApiAppointmentChannel;
  },
) {
  const response = await apiRequest<ApiAppointmentData>(`/appointments/${id}/complete`, {
    method: 'PATCH',
    ...jsonBody({
      ruleCode,
      note: note?.trim() || null,
      nextAppointmentAt: nextAppointment?.appointmentAt ?? null,
      nextAppointmentTitle: nextAppointment?.title ?? null,
      nextAppointmentDurationMinutes: nextAppointment?.durationMinutes ?? null,
      nextAppointmentChannel: nextAppointment?.channel ?? null,
    }),
  });
  const appointment = mapAppointment(response);
  await (await import('./leadService')).refreshLead(appointment.leadId);
  return appointment;
}

export async function cancelAppointment(id: string, reason: string) {
  const normalizedReason = reason.trim();
  if (!normalizedReason) throw new Error('Vui lòng nhập lý do hủy lịch.');
  const response = await apiRequest<ApiAppointmentData>(`/appointments/${id}/cancel`, {
    method: 'PATCH',
    ...jsonBody({ reason: normalizedReason }),
  });
  return mapAppointment(response);
}
