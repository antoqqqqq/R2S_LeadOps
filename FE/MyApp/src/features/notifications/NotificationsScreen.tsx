import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/common/BottomSheet';
import { ADMIN_TABS, BottomNavigation, DEFAULT_TABS, MANAGER_TABS } from '../../components/layout/BottomNavigation';
import { StackHeader } from '../../components/layout/StackHeader';
import { NotificationFilter } from '../../components/notification/NotificationFilter';
import { NotificationFooter } from '../../components/notification/NotificationFooter';
import { NotificationSection } from '../../components/notification/NotificationSection';
import { NotificationToolbar } from '../../components/notification/NotificationToolbar';
import type { Notification } from '../../types/notification';
import { colors, font, spacing } from '../../theme';
import { useNotifications } from '../../hooks/useNotifications';
import { useDemoAccount } from '../../hooks/useDemoAccount';
import { NOTIFICATION_SCOPE_OPTIONS as SCOPE_OPTIONS } from '../../constants/notifications';

export default function NotificationsScreen() {
  const router = useRouter();
  const account = useDemoAccount();
  const {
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
  } = useNotifications();

  const openNotification = async (notification: Notification) => {
    if (!await markRead(notification)) return;
    switch (notification.referenceType) {
      case 'LEAD':
        if (!notification.referenceId) break;
        router.push({ pathname: '/lead/[id]', params: { id: notification.referenceId } });
        break;
      case 'APPOINTMENT':
        if (!notification.referenceId) break;
        router.push({ pathname: '/appointment/[id]', params: { id: notification.referenceId } });
        break;
      case 'SYSTEM':
      case null:
        break;
    }
  };

  return (
    <View style={styles.screen}>
      <StackHeader
        title="Thông báo"
        subtitle="Cập nhật mới nhất từ R2S Academy"
        actions={[{ key: 'settings', glyph: '⋯', label: 'Tùy chọn thông báo', onPress: () => setScopeSheetVisible(true) }]}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <NotificationFilter
          activeFilter={activeFilter}
          unreadCount={unreadCount}
          onChange={setActiveFilter}
        />
        <NotificationToolbar
          scope={scope}
          onScopePress={() => setScopeSheetVisible(true)}
          onReadAll={markAllRead}
          disabled={unreadCount === 0 || pendingNotificationId !== null}
          loading={isMarkingAllRead}
        />

        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.emptyText}>Đang tải thông báo…</Text>
          </View>
        ) : grouped.length ? grouped.map((group) => (
          <NotificationSection
            key={group.title}
            title={group.title}
            notifications={group.items}
            onPressNotification={openNotification}
            pendingNotificationId={pendingNotificationId}
          />
        )) : (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}><Text style={styles.emptyGlyph}>✓</Text></View>
            <Text style={styles.emptyTitle}>
              {activeFilter === 'unread' ? 'Bạn đã xem hết thông báo' : 'Chưa có thông báo đã đọc'}
            </Text>
            <Text style={styles.emptyText}>Các cập nhật liên quan sẽ hiển thị tại đây.</Text>
          </View>
        )}

        <NotificationFooter />
      </ScrollView>

      <BottomNavigation
        activeKey="notifications"
        tabs={(account.role === 'Admin' ? ADMIN_TABS : account.role === 'Manager' ? MANAGER_TABS : DEFAULT_TABS).map((tab) => tab.key === 'notifications' ? { ...tab, badgeCount: unreadCount } : tab)}
        onChange={(key) => {
          if (key === 'dashboard') router.push('/dashboard');
          else if (key === 'leads') router.push('/leads');
          else if (key === 'assignment') router.push('/assignment');
          else if (key === 'activities') router.push('/activities');
          else if (key === 'modules') router.push('/modules');
          else if (key === 'profile') router.push('/profile');
        }}
      />

      <BottomSheet
        visible={scopeSheetVisible}
        onClose={() => setScopeSheetVisible(false)}
        title="Phạm vi thông báo"
      >
        {SCOPE_OPTIONS.map((option) => (
          <Pressable
            key={option.key}
            accessibilityRole="button"
            onPress={() => {
              setScope(option.key);
              setScopeSheetVisible(false);
            }}
          >
            <Text style={[styles.scopeOption, scope === option.key && styles.scopeOptionSelected]}>
              {option.label}{scope === option.key ? '  ✓' : ''}
            </Text>
          </Pressable>
        ))}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xl },
  empty: { alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.xl, gap: spacing.sm },
  loading: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  emptyIcon: { width: 54, height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 27, backgroundColor: colors.primaryTint },
  emptyGlyph: { color: colors.primary, fontSize: font.title, fontWeight: '800' },
  emptyTitle: { color: colors.ink, fontSize: font.body, fontWeight: '700', textAlign: 'center' },
  emptyText: { color: colors.inkSoft, fontSize: font.small, textAlign: 'center' },
  scopeOption: { minHeight: 48, paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line, color: colors.ink, fontSize: font.body },
  scopeOptionSelected: { color: colors.primary, fontWeight: '700' },
});
