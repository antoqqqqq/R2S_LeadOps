import type { ApiNotificationData, ApiPage } from '../types/api';
import type { Notification, NotificationScope } from '../types/notification';
import { apiRequest } from './apiClient';
import { getLeadById } from './leadService';

export type {
  Notification,
  NotificationReferenceType,
  NotificationScope,
  NotificationType,
} from '../types/notification';

let notificationsCache: Notification[] = [];

function mapNotification(record: ApiNotificationData): Notification {
  return {
    id: String(record.id),
    type: record.type,
    title: record.title,
    message: record.message,
    createdAt: record.createdAt,
    isRead: record.isRead,
    referenceType: record.referenceType,
    referenceId: record.referenceId === null ? undefined : String(record.referenceId),
  };
}

export function getNotifications(): Notification[] {
  return notificationsCache.map((item) => ({ ...item }));
}

export async function refreshNotifications(): Promise<Notification[]> {
  notificationsCache = [];
  const records: ApiNotificationData[] = [];
  for (let page = 0; ; page += 1) {
    const result = await apiRequest<ApiPage<ApiNotificationData>>(
      `/notifications?page=${page}&size=100`,
    );
    records.push(...result.content);
    if (result.last || page + 1 >= result.totalPages) break;
  }
  notificationsCache = records.map(mapNotification);
  return getNotifications();
}

export function getNotificationScope(notification: Notification): Exclude<NotificationScope, 'all'> {
  if (notification.referenceType === 'SYSTEM' || notification.referenceType === null) return 'system';
  if (notification.referenceType === 'APPOINTMENT') return 'activities';
  return 'leads';
}

export function getNotificationReferenceLabel(notification: Notification) {
  if (notification.referenceType === 'SYSTEM' || notification.referenceType === null) {
    return `R2S Academy · Hệ thống${notification.referenceId ? `: ${notification.referenceId}` : ''}`;
  }

  if (notification.referenceType === 'LEAD') {
    const lead = notification.referenceId ? getLeadById(notification.referenceId) : undefined;
    return `Lead: ${lead?.name ?? notification.referenceId ?? '—'}`;
  }

  return `Lịch hẹn${notification.referenceId ? ` #${notification.referenceId}` : ''}`;
}

export function getUnreadNotificationCount() {
  return notificationsCache.filter((notification) => !notification.isRead).length;
}

export async function markNotificationRead(id: string) {
  const updated = await apiRequest<ApiNotificationData>(`/notifications/${id}/read`, {
    method: 'PATCH',
  });
  const notification = mapNotification(updated);
  notificationsCache = notificationsCache.map((item) => item.id === id ? notification : item);
}

export async function markAllNotificationsRead() {
  await apiRequest<void>('/notifications/read-all', { method: 'PATCH' });
  notificationsCache = notificationsCache.map((item) => ({ ...item, isRead: true }));
}
