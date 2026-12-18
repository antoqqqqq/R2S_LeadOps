import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SectionHeading } from '../../components/common/SectionHeading';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { LeadResourceCard } from '../../components/dashboard/LeadResourceCard';
import { ManagementSummaryCard } from '../../components/dashboard/ManagementSummaryCard';
import type { ManagementSummary } from '../../types/dashboard';
import { ADMIN_PEOPLE_MODULES as PEOPLE_MODULES, ADMIN_SYSTEM_MODULES as SYSTEM_MODULES } from '../../constants/modules';
import { MetricCard } from '../../components/dashboard/MetricCard';
import { MetricGrid } from '../../components/dashboard/MetricGrid';
import { OrganizationPerformanceCard } from '../../components/dashboard/OrganizationPerformanceCard';
import { SystemConnectionBanner } from '../../components/dashboard/SystemConnectionBanner';
import { BottomNavigation, ADMIN_TABS } from '../../components/layout/BottomNavigation';
import { getOrganizationMetrics, getTopLeads } from '../../services/adminDashboardService';
import type { ApiTopLead } from '../../types/api';
import { ModuleRecordCard } from '../../components/modules/ModuleRecordCard';
import { getUnreadNotificationCount } from '../../services/notificationService';
import { colors, font, spacing } from '../../theme';

type Props = { accountName: string; onSwitchAccount: () => void; onNavigate: (path: string) => void };

function ManagementGrid({ items, onPress }: { items: ManagementSummary[]; onPress: (id: string) => void }) {
  return (
    <View style={styles.managementGrid}>
      {items.map((item) => (
        <View key={item.id} style={styles.managementCell}>
          <ManagementSummaryCard item={item} onPress={onPress} />
        </View>
      ))}
    </View>
  );
}

export function AdminDashboard({ accountName, onSwitchAccount, onNavigate }: Props) {
  const [metrics, setMetrics] = useState<Awaited<ReturnType<typeof getOrganizationMetrics>> | null>(null);
  const [topLeads, setTopLeads] = useState<ApiTopLead[]>([]);
  useEffect(() => {
    getOrganizationMetrics().then(setMetrics).catch((error) => {
      Alert.alert('Không thể tải dashboard', error instanceof Error ? error.message : 'Đã xảy ra lỗi.');
    });
    getTopLeads().then(setTopLeads).catch((error) => {
      Alert.alert('Không thể tải Lead ưu tiên', error instanceof Error ? error.message : 'Đã xảy ra lỗi.');
    });
  }, []);

  const openModule = (id: string) => onNavigate(`/modules?module=${id}`);
  const showDemoNotice = (feature: string) => {
    Alert.alert(feature, 'Backend hiện chưa cung cấp endpoint cho chức năng này.');
  };

  return (
    <View style={styles.screen}>
      <DashboardHeader
        role="Admin"
        accountName={accountName}
        organization="R2S Academy"
        unreadCount={getUnreadNotificationCount()}
        onSwitchAccount={onSwitchAccount}
        onNotificationsPress={() => onNavigate('/notifications')}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Text style={styles.title}>Tổng quan tổ chức</Text>
          <Text style={styles.subtitle}>Tổng hợp dữ liệu hiện có từ backend</Text>
        </View>

        <MetricGrid columns={2}>
          <MetricCard label="Tổng Leads" value={metrics?.leads.toLocaleString('vi-VN') ?? '—'} tone="primary" onPress={() => onNavigate('/leads')} />
          <MetricCard label="Khách hàng" value={metrics?.customers.toLocaleString('vi-VN') ?? '—'} tone="success" onPress={() => openModule('customers')} />
          <MetricCard label="Nhân viên" value={metrics?.members ?? '—'} tone="info" onPress={() => openModule('users')} />
          <MetricCard label="Chuyển đổi" value={metrics?.conversionRate ?? '—'} tone="warning" onPress={() => showDemoNotice('Hiệu suất chuyển đổi')} />
        </MetricGrid>

        {metrics ? <OrganizationPerformanceCard metrics={metrics} /> : null}

        <View>
          <SectionHeading title="Lead ưu tiên" subtitle="Tối đa 5 Lead theo điểm số" />
          {topLeads.map((lead) => (
            <ModuleRecordCard
              key={lead.leadId}
              title={lead.leadName}
              subtitle={`${lead.totalScore} điểm · ${lead.leadStatus}`}
              detail={`${lead.ownerName ?? 'Chưa phân công'}${lead.courseName ? ` · ${lead.courseName}` : ''}`}
              actionLabel="Mở chi tiết"
              onAction={() => onNavigate(`/lead/${lead.leadId}`)}
            />
          ))}
          {!topLeads.length ? <Text style={styles.subtitle}>Chưa có Lead ưu tiên.</Text> : null}
        </View>

        <View>
          <SectionHeading
            title="Quản lý nhân sự"
            subtitle="Thành viên và quyền truy cập"
            actionLabel="Xem mô-đun"
            onAction={() => openModule('users')}
          />
          <ManagementGrid items={PEOPLE_MODULES} onPress={openModule} />
        </View>

        <View>
          <SectionHeading
            title="Quản lý hệ thống"
            subtitle="CRM, automation và tổ chức"
            actionLabel="Tất cả mô-đun"
            onAction={() => onNavigate('/modules')}
          />
          <ManagementGrid items={SYSTEM_MODULES} onPress={openModule} />
        </View>

        <View>
          <SectionHeading title="Tài nguyên Lead" subtitle="Nhập và đồng bộ dữ liệu" />
          <LeadResourceCard
            onAutomaticPress={() => openModule('integrations')}
            onManualPress={() => onNavigate('/lead/create')}
          />
        </View>

        {metrics ? <SystemConnectionBanner lastSyncTime={metrics.lastSyncTime} /> : null}

        <Text style={styles.disclaimer}>
          Số liệu được đồng bộ từ Backend. Các mô-đun chưa có endpoint sẽ hiển thị trống.
        </Text>
      </ScrollView>

      <BottomNavigation
        activeKey="dashboard"
        tabs={ADMIN_TABS.map((tab) => tab.key === 'notifications'
          ? { ...tab, badgeCount: getUnreadNotificationCount() }
          : tab)}
        onChange={(key) => {
          if (key === 'dashboard') return;
          if (key === 'leads') onNavigate('/leads');
          else if (key === 'assignment') onNavigate('/assignment');
          else if (key === 'modules') onNavigate('/modules');
          else if (key === 'notifications') onNavigate('/notifications');
          else if (key === 'profile') onNavigate('/profile');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xl },
  intro: { gap: spacing.xs },
  title: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  subtitle: { color: colors.inkSoft, fontSize: font.small },
  managementGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -spacing.xs },
  managementCell: { width: '50%', paddingHorizontal: spacing.xs, paddingBottom: spacing.sm },
  disclaimer: { color: colors.inkSoft, fontSize: 11, lineHeight: 17, textAlign: 'center', paddingHorizontal: spacing.sm },
});
