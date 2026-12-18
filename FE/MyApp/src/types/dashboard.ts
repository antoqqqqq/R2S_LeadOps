export type DemoRole = 'Staff' | 'Manager' | 'Admin';
export type DemoAccount = {
  id: string;
  fullName: string;
  email: string;
  role: DemoRole;
  status: string;
  synthetic?: boolean;
};

export type OrganizationScope = 'all' | 'sales' | 'marketing';
export type OrganizationMonth = 'Tháng 10/2026' | 'Tháng 9/2026' | 'Tháng 8/2026';

export type OrganizationMetrics = {
  leads: number;
  customers: number;
  members: number;
  conversionRate: string;
  qualifiedLeads: number;
  newCustomers: number;
  lockedAccounts: number;
  roleCount: number;
  pipelineCount: number;
  customFieldCount: number;
  workflowCount: number;
  activeWorkflowCount: number;
  sources: string[];
  lastSyncTime: string;
};

export type ManagementSummary = {
  id: string;
  title: string;
  description: string;
  glyph: string;
  meta?: string;
};
