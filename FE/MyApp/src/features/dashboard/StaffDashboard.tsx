import { type Href, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { ActionCard } from '../../components/dashboard/ActionCard';
import { DashboardGreeting } from '../../components/dashboard/DashboardGreeting';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { AlertBanner } from '../../components/dashboard/FeedbackBanner';
import { SectionHeading } from '../../components/common/SectionHeading';
import { LeadSourceOverview } from '../../components/dashboard/LeadSourceOverview';
import { LeadStageOverview } from '../../components/dashboard/LeadStageOverview';
import { MetricCard } from '../../components/dashboard/MetricCard';
import { MetricGrid } from '../../components/dashboard/MetricGrid';
import { PriorityLeadCard } from '../../components/dashboard/PriorityLeadCard';
import { BottomNavigation, DEFAULT_TABS, MANAGER_TABS } from '../../components/layout/BottomNavigation';
import { getUnreadNotificationCount } from '../../services/notificationService';
import { getAppointments } from '../../services/appointmentService';
import { getLeads, refreshLeads } from '../../services/leadService';
import { colors } from '../../theme';
import type { DemoRole } from '../../types/dashboard';
import type { Lead, Stage } from '../../types/lead';

type Props = { role: DemoRole; fullName: string; onSwitchAccount: () => void };

export function StaffDashboard({ role, fullName, onSwitchAccount }: Props) {
  const router = useRouter();
  const [leads, setLeads] = useState(getLeads);
  const [overdue, setOverdue] = useState(0);
  useEffect(() => {
    Promise.all([refreshLeads(), getAppointments()])
      .then(([loadedLeads, appointments]) => {
        setLeads(loadedLeads);
        const now = Date.now();
        setOverdue(appointments.filter((appointment) =>
          appointment.status !== 'COMPLETED'
          && appointment.status !== 'CANCELLED'
          && new Date(appointment.appointmentAt).getTime() < now,
        ).length);
      })
      .catch(() => {
        setLeads(getLeads());
        setOverdue(0);
      });
  }, []);
  const metrics = {
    total: leads.length,
    new: leads.filter((lead) => lead.stage === 'new').length,
    hot: leads.filter((lead) => lead.stage === 'hot').length,
    won: leads.filter((lead) => lead.stage === 'won').length,
    lost: leads.filter((lead) => lead.stage === 'lost').length,
    overdue,
  };
  const stageCounts = leads.reduce<Partial<Record<Stage, number>>>((counts, lead) => {
    counts[lead.stage] = (counts[lead.stage] ?? 0) + 1;
    return counts;
  }, {});
  const sources = [...leads.reduce((counts, lead) => {
    if (lead.source) counts.set(lead.source, (counts.get(lead.source) ?? 0) + 1);
    return counts;
  }, new Map<string, number>())].map(([source, count]) => ({ source, count }));
  const priorityLeads = [...leads]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((lead: Lead) => ({ ...lead, fullName: lead.name }));
  const go = (pathname: string, params?: Record<string, string>) =>
    router.navigate({ pathname, params } as unknown as Href);
  const goLeads = (params?: Record<string, string>) => go('/leads', params);
  const goActivities = (params?: Record<string, string>) => go('/activities', params);
  const soon = (what: string) => Alert.alert(what, 'Tính năng này sẽ được bổ sung ở màn hình chi tiết lead.');

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <DashboardHeader
        role={role}
        accountName={fullName}
        organization="R2S Academy"
        unreadCount={getUnreadNotificationCount()}
        onSwitchAccount={onSwitchAccount}
        onNotificationsPress={() => go('/notifications')}
      />

      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }} showsVerticalScrollIndicator={false}>
        <DashboardGreeting
          fullName={fullName}
          dataScope={role === 'Manager'
            ? 'Snapshot · Toàn bộ Lead của nhóm · Lịch chăm sóc minh họa'
            : 'Snapshot · Lead gán cho tài khoản · Lịch chăm sóc minh họa'}
        />

        {metrics.overdue > 0 ? (
          <AlertBanner
            severity="warning"
            title={`${metrics.overdue} lịch chăm sóc đã quá hạn`}
            message="Ưu tiên gọi Nguyễn Minh Anh trước 11:00."
            actionLabel="Xem việc quá hạn"
            onAction={() => goActivities({ filter: 'overdue' })}
          />
        ) : null}

        <ActionCard
          title="Xem việc cần làm hôm nay"
          description="Ưu tiên các lịch chăm sóc quá hạn"
          badgeCount={metrics.overdue}
          onPress={() => goActivities({ filter: 'today' })}
        />

        <MetricGrid>
          <MetricCard label="Tổng leads" value={metrics.total} tone="primary" onPress={() => goLeads()} />
          <MetricCard label="Mới" caption="NEW" value={metrics.new} tone="info" onPress={() => goLeads({ stage: 'NEW' })} />
          <MetricCard label="Ưu tiên" caption="HOT" value={metrics.hot} tone="error" onPress={() => goLeads({ stage: 'HOT' })} />
          <MetricCard label="Thành công" caption="WON" value={metrics.won} tone="success" onPress={() => goLeads({ stage: 'WON' })} />
          <MetricCard label="Đã mất" caption="LOST" value={metrics.lost} tone="neutral" onPress={() => goLeads({ stage: 'LOST' })} />
          <MetricCard label="Quá hạn" value={metrics.overdue} tone="warning" onPress={() => goActivities({ filter: 'overdue' })} />
        </MetricGrid>

        <View>
          <SectionHeading title="Lead ưu tiên" actionLabel="Xem tất cả" onAction={() => goLeads({ stage: 'HOT' })} />
          {priorityLeads.map((lead) => (
            <PriorityLeadCard
              key={lead.id}
              {...lead}
              hidePhone={role === 'Staff'}
              onPress={() => goLeads({ id: lead.id })}
              onAddNote={() => soon('Thêm ghi chú')}
              onUpdateStatus={() => soon('Cập nhật trạng thái')}
            />
          ))}
        </View>

        <View>
          <SectionHeading title="Leads theo stage" />
          <LeadStageOverview counts={stageCounts} onPressStage={(stage) => goLeads({ stage })} />
        </View>

        <View>
          <SectionHeading title="Leads theo nguồn" />
          <LeadSourceOverview data={sources} onPressSource={(source) => goLeads({ source })} />
        </View>
      </ScrollView>

      <BottomNavigation
        activeKey="dashboard"
        tabs={(role === 'Manager' ? MANAGER_TABS : DEFAULT_TABS).map((tab) => tab.key === 'notifications'
          ? { ...tab, badgeCount: getUnreadNotificationCount() }
          : tab)}
        onChange={(key) => {
          if (key === 'leads') router.navigate('/(tabs)/leads');
          else if (key === 'assignment') router.navigate('/(tabs)/assignment');
          else if (key === 'activities') router.navigate('/(tabs)/activities');
          else if (key === 'notifications') router.navigate('/(tabs)/notifications');
          else if (key === 'profile') router.navigate('/(tabs)/profile');
        }}
      />
    </View>
  );
}
