import { useEffect, useMemo, useState } from 'react';
import { useToast } from '../components/common/Feedback';
import {
  getNotifications,
  getNotificationScope,
  markAllNotificationsRead,
  markNotificationRead,
  refreshNotifications,
} from '../services/notificationService';
import type { Notification, NotificationReadFilter, NotificationScope } from '../types/notification';
import { useDemoAccount } from './useDemoAccount';

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function sectionTitle(date: Date, today: Date) {
  const difference = Math.round(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
      - new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) / 86400000,
  );
  if (difference === 0) return 'Hôm nay';
  if (difference === 1) return 'Hôm qua';
  return new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function useNotifications() {
  const account = useDemoAccount();
  const { show } = useToast();
  const [notificationState, setNotificationState] = useState(() => ({
    accountId: account.id,
    notifications: [] as Notification[],
  }));
  const notifications = useMemo(
    () => notificationState.accountId === account.id ? notificationState.notifications : [],
    [account.id, notificationState],
  );
  const [activeFilter, setActiveFilter] = useState<NotificationReadFilter>('unread');
  const [scope, setScope] = useState<NotificationScope>('all');
  const [scopeSheetVisible, setScopeSheetVisible] = useState(false);
  const [loadedAccountId, setLoadedAccountId] = useState<string | null>(null);
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false);
  const [pendingNotificationId, setPendingNotificationId] = useState<string | null>(null);
  const today = useMemo(() => new Date(), []);
  const isLoading = loadedAccountId !== account.id;
  useEffect(() => {
    let active = true;
    refreshNotifications().then((items) => {
      if (active) setNotificationState({ accountId: account.id, notifications: items });
    }).catch((error: unknown) => {
      if (active) {
        show({
          type: 'error',
          message: error instanceof Error ? error.message : 'Không thể tải thông báo.',
        });
      }
    }).finally(() => {
      if (active) setLoadedAccountId(account.id);
    });
    return () => {
      active = false;
    };
  }, [account.id, show]);

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;
  const visible = useMemo(() => notifications
    .filter((notification) => activeFilter === 'unread' ? !notification.isRead : notification.isRead)
    .filter((notification) => scope === 'all' || getNotificationScope(notification) === scope)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [activeFilter, notifications, scope]);

  const grouped = useMemo(() => {
    const groups = new Map<string, { title: string; items: Notification[] }>();
    visible.forEach((notification) => {
      const createdAt = new Date(notification.createdAt);
      const key = dayKey(createdAt);
      const group = groups.get(key);
      if (group) group.items.push(notification);
      else groups.set(key, { title: sectionTitle(createdAt, today), items: [notification] });
    });
    return [...groups.values()];
  }, [today, visible]);

  const refresh = () => setNotificationState({
    accountId: account.id,
    notifications: getNotifications(),
  });

  const markAllRead = async () => {
    if (isMarkingAllRead) return;
    setIsMarkingAllRead(true);
    try {
      await markAllNotificationsRead();
      refresh();
      show({ type: 'success', message: 'Tất cả thông báo đã được đánh dấu là đã đọc.' });
    } catch (error) {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể cập nhật thông báo.' });
    } finally {
      setIsMarkingAllRead(false);
    }
  };

  const markRead = async (notification: Notification) => {
    if (pendingNotificationId) return false;
    if (notification.isRead) return true;
    setPendingNotificationId(notification.id);
    try {
      await markNotificationRead(notification.id);
      refresh();
      show({ type: 'success', message: 'Thông báo đã được đánh dấu là đã đọc.' });
      return true;
    } catch (error) {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể cập nhật thông báo.' });
      return false;
    } finally {
      setPendingNotificationId(null);
    }
  };

  return {
    activeFilter,
    setActiveFilter,
    scope,
    setScope,
    scopeSheetVisible,
    setScopeSheetVisible,
    unreadCount,
    grouped,
    isLoading,
    markAllRead,
    markRead,
    isMarkingAllRead,
    pendingNotificationId,
  };
}
