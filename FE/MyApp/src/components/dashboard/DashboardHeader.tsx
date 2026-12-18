import { StackHeader } from '../layout/StackHeader';
import type { DemoRole } from '../../types/dashboard';

type Props = {
  role: DemoRole;
  accountName: string;
  organization: string;
  unreadCount: number;
  onSwitchAccount: () => void;
  onNotificationsPress: () => void;
};

export function DashboardHeader({
  role,
  accountName,
  organization,
  unreadCount,
  onSwitchAccount,
  onNotificationsPress,
}: Props) {
  const isAdmin = role === 'Admin';
  const roleLabel = role === 'Admin' ? 'Admin' : role === 'Manager' ? 'Manager' : 'Staff';

  return (
    <StackHeader
      title={isAdmin ? organization : 'Tổng quan'}
      subtitle={isAdmin ? `${roleLabel} · Quản trị tổ chức` : `${roleLabel} · ${accountName}`}
      actions={[
        { key: 'switch-account', glyph: '⇄', label: 'Đổi tài khoản demo', onPress: onSwitchAccount },
        { key: 'notifications', glyph: '◉', label: 'Thông báo', badgeCount: unreadCount, onPress: onNotificationsPress },
      ]}
    />
  );
}
