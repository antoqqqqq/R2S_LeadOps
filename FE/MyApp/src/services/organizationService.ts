import { apiRequest, jsonBody } from './apiClient';
import type { ApiOrganization, ApiOrganizationRequest, ApiPage, ApiPageQuery } from '../types/api';

export async function getOrganizations(query: ApiPageQuery & { search?: string; status?: string } = {}) {
  const params = new URLSearchParams({
    page: String(query.page ?? 0),
    size: String(query.size ?? 100),
  });
  if (query.search?.trim()) params.set('search', query.search.trim());
  if (query.status) params.set('status', query.status);
  return apiRequest<ApiPage<ApiOrganization>>(`/admin/organizations?${params.toString()}`);
}

export function createOrganization(input: ApiOrganizationRequest) {
  return apiRequest<ApiOrganization>('/admin/organizations', { method: 'POST', ...jsonBody(input) });
}

export function updateOrganization(id: string, input: ApiOrganizationRequest) {
  return apiRequest<ApiOrganization>(`/admin/organizations/${id}`, { method: 'PUT', ...jsonBody(input) });
}

export function setOrganizationActive(id: string, active: boolean) {
  return apiRequest<ApiOrganization>(`/admin/organizations/${id}/${active ? 'activate' : 'deactivate'}`, {
    method: 'PATCH',
  });
}
