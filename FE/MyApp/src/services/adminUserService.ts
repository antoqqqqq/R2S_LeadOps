import { apiRequest, jsonBody } from './apiClient';
import type {
  ApiAdminUserRequest,
  ApiAdminUsersQuery,
  ApiLeadResponse,
  ApiPage,
  ApiUserResponse,
} from '../types/api';

export async function getUsers(query: ApiAdminUsersQuery = {}) {
  const params = new URLSearchParams({
    page: String(query.page ?? 0),
    size: String(query.size ?? 100),
  });
  if (query.role) params.set('role', query.role);
  if (query.status) params.set('status', query.status);
  if (query.search?.trim()) params.set('search', query.search.trim());
  return apiRequest<ApiPage<ApiUserResponse>>(`/admin/users?${params.toString()}`);
}

export async function getStaffUsers(query: ApiAdminUsersQuery = {}) {
  const response = await getUsers({ ...query, role: 'STAFF', status: 'ACTIVE' });
  return response.content;
}

export function getAdminUser(id: string) {
  return apiRequest<ApiUserResponse>(`/admin/users/${id}`);
}

export function createAdminUser(input: ApiAdminUserRequest & { password: string }) {
  return apiRequest<ApiUserResponse>('/admin/users', { method: 'POST', ...jsonBody(input) });
}

export function updateAdminUser(id: string, input: ApiAdminUserRequest) {
  return apiRequest<ApiUserResponse>(`/admin/users/${id}`, { method: 'PUT', ...jsonBody(input) });
}

export function setAdminUserLocked(id: string, locked: boolean) {
  return apiRequest<ApiUserResponse>(`/admin/users/${id}/${locked ? 'lock' : 'unlock'}`, {
    method: 'PUT',
  });
}

export function resetAdminUserPassword(id: string, newPassword: string) {
  return apiRequest<void>(`/admin/users/${id}/reset-password`, {
    method: 'PUT',
    ...jsonBody({ newPassword }),
  });
}

export async function getAdminUserLeads(id: string) {
  const response = await apiRequest<ApiPage<ApiLeadResponse>>(`/admin/users/${id}/leads?page=0&size=100`);
  return response.content;
}
