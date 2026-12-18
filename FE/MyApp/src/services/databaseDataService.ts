import { mockData } from '../data/mockdata';
import { getDemoUserName } from '../data/demoNames';
import { mockLeads } from '../data/leads';
import type { DemoAccount, OrganizationMonth } from '../types/dashboard';
import type { Lead, Stage } from '../types/lead';
import { getDemoAccount, getDemoRole, getDemoUserId } from './demoRoleService';

const usersById = new Map<string, (typeof mockData.users)[number]>(mockData.users.map((user) => [user.id, user]));
const sourcesById = new Map(mockData.lead_sources.map((source) => [source.id, source]));
const statusesById = new Map(mockData.lead_statuses.map((status) => [status.id, status]));
const opportunitiesByLeadId = new Map(mockData.lead_opportunities.map((item) => [item.lead_id, item]));
const assignmentOverrides = new Map<string, string>();
const demoLeadsById = new Map(mockLeads.map((lead) => [lead.id, lead]));

const stages: Record<string, Stage> = {
  NEW: 'new',
  NURTURE: 'nurture',
  WARM: 'warm',
  HOT: 'hot',
  SALE: 'sale',
  WON: 'won',
  LOST: 'lost',
};

function parseDatabaseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?$/.exec(value);
  if (!match) throw new Error(`Định dạng ngày trong mockdata không hợp lệ: ${value}`);
  const [, dayText, monthText, yearText, hourText, minuteText, secondText = '0', fraction = '0'] = match;
  const milliseconds = Number(`0.${fraction}`) * 1000;
  const date = new Date(
    Number(yearText),
    Number(monthText) - 1,
    Number(dayText),
    Number(hourText),
    Number(minuteText),
    Number(secondText),
    Math.floor(milliseconds),
  );
  if (Number.isNaN(date.getTime())) throw new Error(`Ngày trong mockdata không hợp lệ: ${value}`);
  return date;
}

function mapDatabaseLead(record: (typeof mockData.leads)[number]): Lead {
  const opportunity = opportunitiesByLeadId.get(record.id);
  const status = opportunity ? statusesById.get(opportunity.status_id) : undefined;
  const stage = status ? stages[status.code] : undefined;
  if (!stage) throw new Error(`Không ánh xạ được trạng thái của Lead ${record.id}.`);
  const ownerId = assignmentOverrides.get(record.id) ?? opportunity?.assigned_user_id;
  const owner = ownerId ? usersById.get(ownerId) : undefined;

  const mappedLead: Lead = {
    id: record.id,
    name: record.full_name,
    phone: record.phone,
    email: record.email,
    source: opportunity ? sourcesById.get(opportunity.source_id)?.name : undefined,
    stage,
    score: opportunity?.total_score ?? 0,
    ownerName: owner ? getDemoUserName(owner.id, owner.full_name) : undefined,
    createdAt: parseDatabaseDate(record.created_at),
    lastActivityAt: parseDatabaseDate(opportunity?.last_activity_at),
    nextActionAt: parseDatabaseDate(opportunity?.next_action_at),
  };
  const demoLead = demoLeadsById.get(record.id);
  return /^Mock full name \d+$/.test(record.full_name) && demoLead
    ? { ...mappedLead, ...demoLead, id: record.id, ownerName: mappedLead.ownerName }
    : mappedLead;
}

export function getAllDatabaseLeads(): Lead[] {
  return mockData.leads.map(mapDatabaseLead);
}

export function getDatabaseLeadsForCurrentAccount(): Lead[] {
  const role = getDemoRole();
  if (role === 'Admin' || role === 'Manager') return getAllDatabaseLeads();

  const userId = getDemoUserId();
  return mockData.leads
    .filter((lead) => (assignmentOverrides.get(lead.id) ?? opportunitiesByLeadId.get(lead.id)?.assigned_user_id) === userId)
    .map(mapDatabaseLead);
}

export function assignDatabaseLeadDemo(leadId: string, ownerId: string) {
  const leadExists = mockData.leads.some((lead) => lead.id === leadId);
  if (!leadExists) throw new Error(`Không tìm thấy Lead ${leadId}.`);
  const owner = mockData.users.find((user) => user.id === ownerId && user.status === 'ACTIVE');
  if (!owner) throw new Error(`Không tìm thấy nhân viên đang hoạt động ${ownerId}.`);
  assignmentOverrides.set(leadId, ownerId);
}

export function getDatabaseOrganizationCounts(month?: OrganizationMonth) {
  const allLeads = getAllDatabaseLeads();
  const targetMonth = month ? Number(month.match(/\d+/)?.[0]) : undefined;
  const leads = targetMonth
    ? allLeads.filter((lead) => lead.createdAt?.getMonth() === targetMonth - 1)
    : allLeads;
  const statusCounts = leads.reduce<Record<Stage, number>>((counts, lead) => {
    counts[lead.stage] += 1;
    return counts;
  }, { new: 0, nurture: 0, warm: 0, hot: 0, sale: 0, won: 0, lost: 0 });
  const memberCount = mockData.users.filter((user) => user.status === 'ACTIVE').length;
  const qualified = statusCounts.warm + statusCounts.hot + statusCounts.sale;
  const conversionRate = leads.length ? (statusCounts.won / leads.length) * 100 : 0;
  return {
    leads: leads.length,
    members: memberCount,
    qualifiedLeads: qualified,
    conversionRate: `${conversionRate.toFixed(1)}%`,
  };
}

export function getProfileForCurrentDemoAccount() {
  const account: DemoAccount = getDemoAccount();
  const nameParts = account.fullName.trim().split(/\s+/);
  return {
    fullName: account.fullName,
    email: account.email,
    role: account.role,
    status: account.status === 'ACTIVE' ? 'active' as const : 'inactive' as const,
    initials: nameParts.slice(-2).map((part) => part[0] ?? '').join('').toUpperCase(),
  };
}
