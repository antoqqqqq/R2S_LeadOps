import { apiRequest, jsonBody } from './apiClient';
import type { ApiLeadScoreRule, ApiLeadScoreRuleUpdateRequest } from '../types/api';

export function getLeadScoreRules() {
  return apiRequest<ApiLeadScoreRule[]>('/lead-score-rules');
}

export function updateLeadScoreRules(input: ApiLeadScoreRuleUpdateRequest) {
  return apiRequest<ApiLeadScoreRule[]>('/lead-score-rules', {
    method: 'PUT',
    ...jsonBody(input),
  });
}
