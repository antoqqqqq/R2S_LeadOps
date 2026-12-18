import { apiRequest, jsonBody } from './apiClient';
import type { ApiIntegrationConfig, ApiIntegrationConfigRequest } from '../types/api';

export function getIntegrationConfigs() {
  return apiRequest<ApiIntegrationConfig[]>('/admin/integrations');
}

export function updateIntegrationConfig(channel: string, input: ApiIntegrationConfigRequest) {
  return apiRequest<ApiIntegrationConfig>(`/admin/integrations/${encodeURIComponent(channel)}`, {
    method: 'PUT',
    ...jsonBody(input),
  });
}
