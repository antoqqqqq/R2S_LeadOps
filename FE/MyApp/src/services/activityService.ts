import type { ActivityRecord, CreateActivityValues } from '../types/activity';
import type { Lead } from '../types/lead';
import { apiRequest, jsonBody } from './apiClient';
import type { ApiActivityResponse } from '../types/api';

export type { ActivityRecord, NextActionRecord } from '../types/activity';

let cachedActivities: ActivityRecord[] = [];

type ActivityPage = {
  content: ApiActivityResponse[];
  page?: unknown;
};

function mapActivity(response: ApiActivityResponse, lead?: Lead): ActivityRecord {
  const createdAt = new Date(response.createdAt);
  const type: ActivityRecord['type'] =
    response.activityType === 'MEETING' ? 'meeting'
      : response.activityType === 'EMAIL' ? 'email'
      : response.activityType === 'NOTE' ? 'note'
      : response.activityType === 'FOLLOW_UP' ? 'follow_up'
      : response.activityType === 'MESSAGE' || response.activityType === 'ZALO' ? 'message'
      : 'call';
  return {
    id: String(response.id),
    title: `${response.activityType} · ${lead?.name ?? `Lead ${response.leadId}`}`,
    type,
    apiActivityType: response.activityType,
    result: response.result ?? undefined,
    contactName: lead?.name ?? `Lead ${response.leadId}`,
    contactType: 'Lead',
    leadId: String(response.leadId),
    appointmentId: response.appointmentId ? String(response.appointmentId) : undefined,
    stage: lead?.stage,
    at: createdAt,
    recordedAt: createdAt,
    ownerName: response.createdByName,
    ownerRole: 'Nhân viên',
    note: response.content,
    connected: response.activityType === 'CALL' || response.activityType === 'MEETING',
    completed: true,
    resultNote: response.result ?? undefined,
    nextAction: response.nextAction && response.nextActionAt ? {
      at: new Date(response.nextActionAt),
      title: response.nextAction,
      ownerName: response.createdByName,
    } : undefined,
  };
}

export function getActivities(): ActivityRecord[] {
  return cachedActivities.map((activity) => ({
    ...activity,
    nextAction: activity.nextAction ? { ...activity.nextAction } : undefined,
  }));
}

export function getActivityById(id: string): ActivityRecord | undefined {
  return cachedActivities.find((activity) => activity.id === id);
}

export async function refreshActivities(leadId: string, page = 0, size = 100): Promise<ActivityRecord[]> {
  const response = await apiRequest<ActivityPage>(`/leads/${leadId}/activities?page=${page}&size=${size}`);
  const lead = (await import('./leadService')).getLeadById(leadId);
  const activities = response.content.map((item) => mapActivity(item, lead));
  cachedActivities = [
    ...activities,
    ...cachedActivities.filter((item) => !activities.some((activity) => activity.id === item.id)),
  ];
  return getActivities();
}

export async function getActivitiesByAppointment(
  appointmentId: string,
  page = 0,
  size = 100,
): Promise<ActivityRecord[]> {
  const response = await apiRequest<ActivityPage>(
    `/appointments/${appointmentId}/activities?page=${page}&size=${size}`,
  );
  const leadId = response.content[0]?.leadId;
  const lead = leadId ? (await import('./leadService')).getLeadById(String(leadId)) : undefined;
  return response.content.map((item) => mapActivity(item, lead));
}

export async function createActivity(lead: Lead, values: CreateActivityValues): Promise<ActivityRecord> {
  const response = await apiRequest<ApiActivityResponse>(`/leads/${lead.id}/activities`, {
    method: 'POST',
    ...jsonBody(values),
  });
  if (!response || typeof response !== 'object' || !('id' in response)) {
    throw new Error('Backend chưa trả về dữ liệu hoạt động hợp lệ.');
  }
  const activity = mapActivity(response, lead);
  cachedActivities = [activity, ...cachedActivities.filter((item) => item.id !== activity.id)];
  await (await import('./leadService')).refreshLead(lead.id);
  return activity;
}

export async function updateActivity(
  leadId: string,
  activityId: string,
  values: CreateActivityValues,
): Promise<ActivityRecord> {
  const response = await apiRequest<ApiActivityResponse>(`/leads/${leadId}/activities/${activityId}`, {
    method: 'PUT',
    ...jsonBody(values),
  });
  const activity = mapActivity(response);
  cachedActivities = cachedActivities.map((item) => item.id === activityId ? activity : item);
  await (await import('./leadService')).refreshLead(leadId);
  return activity;
}

export async function saveActivityResult(id: string, resultNote: string) {
  const activity = cachedActivities.find((item) => item.id === id);
  if (!activity?.leadId) throw new Error(`Không tìm thấy hoạt động ${id}.`);
  if (!activity.apiActivityType) throw new Error('Hoạt động không có loại Activity hợp lệ.');
  return updateActivity(activity.leadId, id, {
    activityType: activity.apiActivityType,
    result: 'OTHER',
    content: `${activity.note}${resultNote.trim() ? `\nKết quả: ${resultNote.trim()}` : ''}`,
    nextAction: activity.nextAction?.title ?? null,
    nextActionAt: activity.nextAction?.at.toISOString() ?? null,
  });
}
