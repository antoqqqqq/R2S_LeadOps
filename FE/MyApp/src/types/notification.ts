import type { ApiNotificationReferenceType, ApiNotificationType } from './api';

export type NotificationType = ApiNotificationType;
export type NotificationReferenceType = ApiNotificationReferenceType | null;
export type NotificationScope = 'all' | 'leads' | 'activities' | 'system';
export type NotificationReadFilter = 'unread' | 'read';

export type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  referenceType: NotificationReferenceType;
  referenceId?: string;
};
