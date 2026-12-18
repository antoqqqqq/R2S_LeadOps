import type { NotificationScope } from '../types/notification';

export const NOTIFICATION_SCOPE_OPTIONS: { key: NotificationScope; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'leads', label: 'Lead' },
  { key: 'activities', label: 'Hoạt động' },
  { key: 'system', label: 'Hệ thống' },
];
