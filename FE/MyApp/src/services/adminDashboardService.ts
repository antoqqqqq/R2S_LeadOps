import type { OrganizationMetrics } from '../types/dashboard';
import { apiRequest } from './apiClient';
import { getUsers } from './adminUserService';
import type { ApiTopLead } from '../types/api';

type LeadCounter = {
  totalLeads: number;
  new: number;
  nurtureLeads: number;
  warmLeads: number;
  hotLeads: number;
  saleLeads: number;
  lostLeads: number;
  wonLeads: number;
};

type LeadResource = { source: string; count: number };

export {
  ORGANIZATION_MONTHS,
  ORGANIZATION_SCOPES,
} from '../constants/organization';
export {
  type OrganizationMetrics,
  type OrganizationMonth,
  type OrganizationScope,
} from '../types/dashboard';

export async function getOrganizationMetrics(
): Promise<OrganizationMetrics> {
  const [counter, resources, usersPage, activeUsers, lockedUsers] = await Promise.all([
    apiRequest<LeadCounter>('/dashboard/counter-lead'),
    apiRequest<LeadResource[]>('/dashboard/lead-resource'),
    getUsers({ size: 100 }),
    getUsers({ size: 1, status: 'ACTIVE' }),
    getUsers({ size: 1, status: 'LOCKED' }),
  ]);
  const users = usersPage.content;
  const qualifiedLeads = counter.warmLeads + counter.hotLeads + counter.saleLeads;
  const conversionRate = counter.totalLeads
    ? `${((counter.wonLeads / counter.totalLeads) * 100).toFixed(1)}%`
    : '0.0%';
  return {
    leads: counter.totalLeads,
    customers: counter.wonLeads,
    members: activeUsers.totalElements,
    conversionRate,
    qualifiedLeads,
    newCustomers: counter.wonLeads,
    lockedAccounts: lockedUsers.totalElements,
    roleCount: new Set(users.map((user) => user.role)).size,
    pipelineCount: 0,
    customFieldCount: 0,
    workflowCount: 0,
    activeWorkflowCount: 0,
    sources: resources.map((resource) => `${resource.source}: ${resource.count}`),
    lastSyncTime: new Date().toLocaleString('vi-VN'),
  };
}

export function getTopLeads() {
  return apiRequest<ApiTopLead[]>('/dashboard/top-leads');
}
