import type { OrganizationMonth, OrganizationScope } from '../types/dashboard';

export const ORGANIZATION_MONTHS: OrganizationMonth[] = [
  'Tháng 10/2026',
  'Tháng 9/2026',
  'Tháng 8/2026',
];

export const ORGANIZATION_SCOPES: { value: OrganizationScope; label: string }[] = [
  { value: 'all', label: 'Toàn tổ chức' },
];
