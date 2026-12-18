import type { DemoRole } from '../types/dashboard';

export type AppPage =
  | 'dashboard'
  | 'leads'
  | 'leadDetail'
  | 'activities'
  | 'activityDetail'
  | 'activityCreate'
  | 'notifications'
  | 'profile'
  | 'modules';

const COMMON_ROLES: readonly DemoRole[] = ['Staff', 'Manager', 'Admin'];

export const PAGE_PERMISSIONS: Record<AppPage, readonly DemoRole[]> = {
  dashboard: COMMON_ROLES,
  leads: COMMON_ROLES,
  leadDetail: COMMON_ROLES,
  activities: COMMON_ROLES,
  activityDetail: COMMON_ROLES,
  activityCreate: COMMON_ROLES,
  notifications: COMMON_ROLES,
  profile: COMMON_ROLES,
  modules: COMMON_ROLES,
};

export function canAccessPage(role: DemoRole, page: AppPage) {
  return PAGE_PERMISSIONS[page].includes(role);
}
