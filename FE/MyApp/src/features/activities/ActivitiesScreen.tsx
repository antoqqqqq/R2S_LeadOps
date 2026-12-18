import { useRouter, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AddActivityButton } from '../../components/activity/AddActivityButton';
import { SearchBar } from '../../components/common/SearchBar';
import { ADMIN_TABS, BottomNavigation, DEFAULT_TABS, MANAGER_TABS } from '../../components/layout/BottomNavigation';
import { StackHeader } from '../../components/layout/StackHeader';
import { useDemoAccount } from '../../hooks/useDemoAccount';
import { getAppointments, type DemoAppointment } from '../../services/appointmentService';
import { getUnreadNotificationCount } from '../../services/notificationService';
import { colors, font, radius, spacing } from '../../theme';

type AppointmentFilter = 'pending' | 'done';

const STATUS_LABELS: Record<DemoAppointment['status'], string> = {
  SCHEDULED: 'Chưa thực hiện',
  CONFIRMED: 'Đã xác nhận',
  COMPLETED: 'Đã hoàn thành',
  CANCELLED: 'Đã hủy',
  NO_SHOW: 'Không tham dự',
};

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export default function ActivitiesScreen() {
  const router = useRouter();
  const account = useDemoAccount();
  const [appointments, setAppointments] = useState<DemoAppointment[]>([]);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<AppointmentFilter>('pending');
  const [refreshing, setRefreshing] = useState(false);

  const refreshAppointments = async () => {
    setRefreshing(true);
    try {
      setAppointments(await getAppointments());
    } catch (error) {
      setAppointments([]);
      Alert.alert(
        'Không thể tải lịch hẹn',
        error instanceof Error ? error.message : 'Đã xảy ra lỗi.',
      );
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    refreshAppointments();
  }, []);

  const filteredAppointments = useMemo(() => {
    const text = normalizeText(query.trim());
    const base = appointments.filter((appointment) => {
      const done = appointment.status === 'COMPLETED'
        || appointment.status === 'CANCELLED'
        || appointment.status === 'NO_SHOW';
      return activeFilter === 'done' ? done : !done;
    });
    if (!text) return base;
    return base.filter((appointment) =>
      normalizeText(`${appointment.title} ${appointment.leadName} ${appointment.ownerName} ${appointment.channel}`)
        .includes(text),
    );
  }, [activeFilter, appointments, query]);

  const pendingCount = appointments.filter((appointment) =>
    appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED',
  ).length;
  const doneCount = appointments.length - pendingCount;

  return (
    <View style={styles.screen}>
      <StackHeader
        title="R2S LeadOps"
        subtitle="Hoạt động · Dữ liệu từ backend"
        actions={[
          { key: 'appointments', glyph: '▣', label: 'Lịch hẹn', onPress: () => router.push('/appointments' as Href) },
          { key: 'notifications', glyph: '◉', label: 'Thông báo', onPress: () => router.push('/notifications' as Href) },
        ]}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshAppointments} tintColor={colors.primary} />}
      >
        <View style={styles.intro}>
          <View style={styles.introCopy}>
            <Text style={styles.heading}>Lịch chăm sóc</Text>
            <Text style={styles.caption}>Cuộc hẹn của Staff, kèm trạng thái và hoạt động follow-up.</Text>
          </View>
          <AddActivityButton onPress={() => router.push('/activity/create')} />
        </View>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Tìm Lead, tiêu đề hoặc kênh cuộc hẹn"
          accessibilityLabel="Tìm kiếm cuộc hẹn"
        />

        <View style={styles.filters}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeFilter === 'pending' }}
            onPress={() => setActiveFilter('pending')}
            style={[styles.filter, activeFilter === 'pending' && styles.filterSelected]}
          >
            <Text style={[styles.filterText, activeFilter === 'pending' && styles.filterTextSelected]}>
              Chưa call · {pendingCount}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeFilter === 'done' }}
            onPress={() => setActiveFilter('done')}
            style={[styles.filter, activeFilter === 'done' && styles.filterSelected]}
          >
            <Text style={[styles.filterText, activeFilter === 'done' && styles.filterTextSelected]}>
              Hoàn tất · {doneCount}
            </Text>
          </Pressable>
        </View>

        {filteredAppointments.length ? filteredAppointments
          .slice()
          .sort((a, b) => new Date(a.appointmentAt).getTime() - new Date(b.appointmentAt).getTime())
          .map((appointment) => (
            <View key={appointment.id} style={styles.appointmentCard}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push(`/appointment/${appointment.id}` as Href)}
                style={styles.appointmentContent}
              >
                <View style={styles.appointmentHeader}>
                  <Text style={styles.appointmentTitle}>{appointment.title}</Text>
                  <Text style={styles.status}>{STATUS_LABELS[appointment.status]}</Text>
                </View>
                <Text style={styles.appointmentValue}>
                  {appointment.leadName} · {appointment.channel}
                </Text>
                <Text style={styles.appointmentValue}>
                  {new Date(appointment.appointmentAt).toLocaleString('vi-VN')} · {appointment.durationMinutes} phút
                </Text>
              </Pressable>
              {activeFilter === 'done' ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({
                    pathname: '/activity/create',
                    params: { leadId: appointment.leadId, appointmentId: appointment.id },
                  } as unknown as Href)}
                  style={styles.activityButton}
                >
                  <Text style={styles.activityButtonText}>＋ Thêm Activity follow-up</Text>
                </Pressable>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push(`/appointment/${appointment.id}` as Href)}
                  style={styles.activityButton}
                >
                  <Text style={styles.activityButtonText}>Hoàn tất / cập nhật lịch hẹn</Text>
                </Pressable>
              )}
            </View>
          )) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Không có cuộc hẹn</Text>
            <Text style={styles.emptyText}>
              {activeFilter === 'done' ? 'Chưa có cuộc hẹn đã hoàn tất.' : 'Chưa có cuộc hẹn chưa thực hiện.'}
            </Text>
          </View>
        )}
      </ScrollView>

      <BottomNavigation
        activeKey={account.role === 'Admin' ? 'modules' : 'activities'}
        tabs={(account.role === 'Admin' ? ADMIN_TABS : account.role === 'Manager' ? MANAGER_TABS : DEFAULT_TABS).map((tab) =>
          tab.key === 'notifications' ? { ...tab, badgeCount: getUnreadNotificationCount() } : tab,
        )}
        onChange={(key) => {
          if (key === 'dashboard') router.push('/dashboard');
          else if (key === 'leads') router.push('/leads');
          else if (key === 'assignment') router.push('/assignment');
          else if (key === 'modules') router.push('/modules');
          else if (key === 'notifications') router.push('/notifications');
          else if (key === 'profile') router.push('/profile');
          else if (key !== 'activities') {
            Alert.alert('Đang phát triển', 'Màn hình này sẽ được bổ sung trong phiên bản tiếp theo.');
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xl },
  intro: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  introCopy: { flex: 1, gap: spacing.xs },
  heading: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  caption: { color: colors.inkSoft, fontSize: font.small, lineHeight: 19 },
  filters: { flexDirection: 'row', gap: spacing.sm },
  filter: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  filterSelected: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  filterText: { color: colors.inkSoft, fontSize: font.small, fontWeight: '700' },
  filterTextSelected: { color: colors.primary },
  appointmentCard: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  appointmentContent: { gap: spacing.sm },
  appointmentHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  appointmentTitle: { flex: 1, color: colors.ink, fontSize: font.body, fontWeight: '800' },
  status: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  appointmentValue: { color: colors.inkSoft, fontSize: font.small, lineHeight: 20 },
  activityButton: {
    alignSelf: 'flex-start',
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryTint,
  },
  activityButtonText: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.xs },
  emptyTitle: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  emptyText: { color: colors.inkSoft, fontSize: font.small, textAlign: 'center' },
});
