import type { Lead } from '../types/lead';
import type {
  ApiCreateLeadRequest,
  ApiBulkAssignLeadsResponse,
  ApiLeadQuery,
  ApiLeadResponse,
  ApiPage,
  ApiLeadScoreEvent,
  ApiUpdateLeadRequest,
  ApiUserRole,
} from '../types/api';
import { apiRequest, jsonBody } from './apiClient';
import { getCurrentUser } from './authService';

export type CreateLeadInput = ApiCreateLeadRequest;
export type LeadListFilters = Pick<ApiLeadQuery, 'stage' | 'source' | 'ownerId' | 'createdFrom' | 'createdTo' | 'followUpFrom' | 'followUpTo' | 'closed'>;

let apiLeads: Lead[] = [];
let apiLoaded = false;
let currentRole: ApiUserRole | null = null;

function mapApiLead(record: ApiLeadResponse): Lead {
  const stage = record.leadStage?.toLowerCase() as Lead['stage'] | undefined;
  return {
    id: String(record.id),
    name: record.fullName,
    phone: record.phone ?? undefined,
    email: record.email ?? undefined,
    manychatId: record.manychatId ?? undefined,
    messengerId: record.messengerId ?? undefined,
    zaloUid: record.zaloUid ?? undefined,
    leadSource: record.leadSource ?? undefined,
    source: record.leadSource ?? undefined,
    campaignCode: record.campaignCode ?? undefined,
    campaign: record.campaignCode ?? undefined,
    currentLevel: record.currentLevel ?? undefined,
    careerGoal: record.careerGoal ?? undefined,
    painPoint: record.painPoint ?? undefined,
    startTimeline: record.startTimeline ?? undefined,
    preferredChannel: record.preferredChannel ?? undefined,
    doNotContact: record.doNotContact,
    fitScore: record.fitScore,
    engagementScore: record.engagementScore,
    intentScore: record.intentScore,
    stage: stage ?? 'new',
    score: record.totalScore,
    ownerId: record.ownerId === null ? undefined : String(record.ownerId),
    ownerName: record.ownerName ?? undefined,
    createdAt: new Date(record.createdAt),
    lastActivityAt: record.lastActivityAt ? new Date(record.lastActivityAt) : null,
    nextActionAt: record.nextActionAt ? new Date(record.nextActionAt) : null,
  };
}

export async function refreshLeads(query = '', filters: LeadListFilters = {}) {
  currentRole = (await getCurrentUser()).role;
  const endpoint = currentRole === 'STAFF' ? '/leads/me' : '/leads';
  const leads: ApiLeadResponse[] = [];
  for (let page = 0; ; page += 1) {
    const params = new URLSearchParams({ page: String(page), size: '100' });
    if (query.trim()) params.set('search', query.trim());
    if (endpoint === '/leads') {
      if (filters.stage) params.set('stage', filters.stage);
      if (filters.source) params.set('source', filters.source);
      if (filters.ownerId !== undefined) params.set('ownerId', String(filters.ownerId));
      if (filters.createdFrom) params.set('createdFrom', filters.createdFrom);
      if (filters.createdTo) params.set('createdTo', filters.createdTo);
      if (filters.followUpFrom) params.set('followUpFrom', filters.followUpFrom);
      if (filters.followUpTo) params.set('followUpTo', filters.followUpTo);
      if (filters.closed !== undefined) params.set('closed', String(filters.closed));
    }
    const response = await apiRequest<ApiPage<ApiLeadResponse>>(`${endpoint}?${params.toString()}`);
    leads.push(...response.content);
    if (response.last || page + 1 >= response.totalPages) break;
  }
  apiLeads = leads.map(mapApiLead);
  apiLoaded = true;
  return getLeads();
}

export async function refreshLead(id: string) {
  const record = await apiRequest<ApiLeadResponse>(`/leads/${id}`);
  const lead = mapApiLead(record);
  apiLeads = apiLeads.map((item) => item.id === id ? lead : item);
  if (!apiLeads.some((item) => item.id === id)) apiLeads = [lead, ...apiLeads];
  apiLoaded = true;
  return lead;
}

export async function getLeadScoreEvents(id: string) {
  const response = await apiRequest<ApiPage<ApiLeadScoreEvent>>(`/leads/${id}/score-events?page=0&size=100`);
  return response.content;
}

export function getLeads(): Lead[] {
  return apiLoaded ? [...apiLeads] : [];
}

export function getLeadById(id: string): Lead | undefined {
  return getLeads().find((lead) => lead.id === id);
}

export async function createLead(input: CreateLeadInput): Promise<Lead> {
  const name = input.fullName.trim();
  const phone = input.phone.trim();
  if (!name) throw new Error('Vui lòng nhập họ tên.');
  if (!phone) throw new Error('Vui lòng nhập số điện thoại.');
  if (!Number.isInteger(input.courseId) || input.courseId < 1) throw new Error('Vui lòng chọn khóa học.');

  const response = await apiRequest<ApiLeadResponse>('/leads', {
    method: 'POST',
    ...jsonBody(input),
  });
  const created = mapApiLead(response);
  apiLoaded = true;
  apiLeads = [created, ...apiLeads];
  return created;
  /*
  const account = getDemoAccount();
  const phoneKey = phone.replace(/\D/g, '');
  const emailKey = input.email?.trim().toLowerCase();
  const duplicate = [...getAllDatabaseLeads(), ...sessionLeads.map(({ lead }) => lead)].some((existing) =>
    (phoneKey && existing.phone?.replace(/\D/g, '') === phoneKey)
    || (emailKey && existing.email?.trim().toLowerCase() === emailKey),
  );
  if (duplicate) throw new Error('Lead đã tồn tại với số điện thoại hoặc email này.');

  const lead: Lead = {
    id: `local-${Date.now()}-${nextLocalId++}`,
    name,
    phone,
    email: input.email?.trim() || undefined,
    manychatId: input.manychatId?.trim() || undefined,
    messengerId: input.messengerId?.trim() || undefined,
    zaloUid: input.zaloUid?.trim() || undefined,
    leadSource: input.leadSource,
    source: input.leadSource
      ? getLeadSourceName(input.leadSource)
      : undefined,
    campaignCode: input.campaignCode?.trim() || undefined,
    campaign: input.campaignCode?.trim() || undefined,
    currentLevel: input.currentLevel?.trim() || undefined,
    careerGoal: input.careerGoal?.trim() || undefined,
    painPoint: input.painPoint?.trim() || undefined,
    startTimeline: input.startTimeline?.trim() || undefined,
    preferredChannel: input.preferredChannel?.trim() || undefined,
    doNotContact: false,
    stage: 'new',
    score: 0,
    ownerName: account.fullName,
    createdAt: new Date(),
  };
  sessionLeads.unshift({ lead, ownerId: account.id });
  return lead;
  */
}

export async function updateLeadDemo(id: string, input: ApiUpdateLeadRequest, owner?: { id: string; name: string }) {
  let response = await apiRequest<ApiLeadResponse>(`/leads/${id}`, {
    method: 'PUT',
    ...jsonBody(input),
  });
  if (owner) {
    response = await apiRequest<ApiLeadResponse>(`/leads/${id}/owner`, {
      method: 'PATCH',
      ...jsonBody({ ownerId: Number(owner.id) }),
    });
  }
  const updated = mapApiLead(response);
  apiLoaded = true;
  apiLeads = apiLeads.map((item) => item.id === id ? updated : item);
  return updated;
  /*
  const lead = getLeadById(id);
  if (!lead) throw new Error(`Không tìm thấy Lead ${id}.`);

  const name = input.fullName?.trim();
  const phone = input.phone?.trim();
  if (input.fullName !== undefined && !name) throw new Error('Vui lòng nhập họ tên.');
  if (input.phone !== undefined && !phone) throw new Error('Vui lòng nhập số điện thoại.');
  if (input.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    throw new Error('Email không hợp lệ.');
  }

  if (owner) {
    const localLead = sessionLeads.find((item) => item.lead.id === id);
    if (localLead) localLead.ownerId = owner.id;
    else assignDatabaseLeadDemo(id, owner.id);
  }

  leadOverrides.set(id, {
    ...leadOverrides.get(id),
    ...(input.fullName !== undefined ? { name } : {}),
    ...(input.phone !== undefined ? { phone } : {}),
    ...(input.email !== undefined ? { email: input.email.trim() || undefined } : {}),
    ...(input.currentLevel !== undefined ? { currentLevel: input.currentLevel } : {}),
    ...(input.careerGoal !== undefined ? { careerGoal: input.careerGoal } : {}),
    ...(input.painPoint !== undefined ? { painPoint: input.painPoint } : {}),
    ...(input.startTimeline !== undefined ? { startTimeline: input.startTimeline } : {}),
    ...(input.preferredChannel !== undefined ? { preferredChannel: input.preferredChannel } : {}),
    ...(input.doNotContact !== undefined ? { doNotContact: input.doNotContact } : {}),
    ...(owner !== undefined ? { ownerName: owner.name } : {}),
  });
  */
}

export async function assignLeadDemo(id: string, ownerId: string, ownerName: string) {
  await updateLeadDemo(id, {}, { id: ownerId, name: ownerName });
}

export async function assignLeads(leadIds: string[], ownerId: string) {
  if (!leadIds.length) throw new Error('Vui lòng chọn ít nhất một Lead.');
  const ids = leadIds.map((id) => Number(id));
  if (ids.some((id) => !Number.isInteger(id) || id < 1)) throw new Error('Danh sách Lead không hợp lệ.');
  const numericOwnerId = Number(ownerId);
  if (!Number.isInteger(numericOwnerId) || numericOwnerId < 1) throw new Error('Nhân viên được chọn không hợp lệ.');
  const result = await apiRequest<ApiBulkAssignLeadsResponse>(
    '/leads/assignments/bulk',
    { method: 'POST', ...jsonBody({ leadIds: ids, ownerId: numericOwnerId }) },
  );
  await refreshLeads();
  return result;
}
