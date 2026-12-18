import { useRouter, type Href } from 'expo-router';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SearchBar } from '../../components/common/SearchBar';
import { SectionHeading } from '../../components/common/SectionHeading';
import { ADMIN_TABS, BottomNavigation, DEFAULT_TABS, MANAGER_TABS } from '../../components/layout/BottomNavigation';
import { StackHeader } from '../../components/layout/StackHeader';
import { LeadCard } from '../../components/lead/LeadCard';
import { FeedbackBanner } from '../../components/common/Feedback';
import { LeadFiltersSheet } from '../../components/lead/LeadFiltersSheet';
import { LeadFilterTabs } from '../../components/lead/LeadFilterTabs';
import { LeadListControls } from '../../components/lead/LeadListControls';
import { ListPagination } from '../../components/lead/ListPagination';
import type { Lead } from '../../types/lead';
import { LEAD_PAGE_SIZE as PAGE_SIZE, LEAD_SORT_LABELS as SORT_LABELS } from '../../constants/leads';
import { getUnreadNotificationCount } from '../../services/notificationService';
import { colors, font, radius, spacing } from '../../theme';
import { useLeadList } from '../../hooks/useLeadList';
import { useDemoAccount } from '../../hooks/useDemoAccount';

export default function LeadsScreen() {
  const router = useRouter();
  const account = useDemoAccount();
  const {
    query,
    updateQuery,
    activeTab,
    selectTab,
    stageFilter,
    setStageFilter,
    emailOnly,
    setEmailOnly,
    sortBy,
    setSortBy,
    setPageSize,
    sheetMode,
    setSheetMode,
    counts,
    sortedLeads,
    visibleLeads,
    filterCount,
    loadError,
  } = useLeadList();
  const navigate = (pathname: string, params?: Record<string, string>) => {
    router.push({ pathname, params } as unknown as Href);
  };

  const openLead = (lead: Lead) => navigate('/lead/[id]', { id: lead.id });

  return (
    <View style={styles.screen}>
      <StackHeader
        title={account.role === 'Staff' ? 'Lead của tôi' : 'Tất cả Leads'}
        actions={account.role !== 'Staff' ? [{
          key: 'add',
          glyph: '+',
          label: 'Thêm Lead',
          onPress: () => router.push('/lead/create' as Href),
        }] : undefined}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {account.role === 'Manager' ? (
          <View style={styles.managerSummary}>
            <View style={styles.managerSummaryHeader}>
              <View style={styles.managerIcon}>
                <Text style={styles.managerIconText}>↗</Text>
              </View>
              <View style={styles.managerSummaryCopy}>
                <Text style={styles.managerTitle}>Tất cả Lead trong nhóm</Text>
                <Text style={styles.managerDescription}>
                  Theo dõi tiến độ, lọc trạng thái và phân công Lead cho nhân viên.
                </Text>
              </View>
            </View>
            <View style={styles.managerMetrics}>
              <View style={styles.managerMetric}>
                <Text style={styles.managerMetricValue}>{counts.all}</Text>
                <Text style={styles.managerMetricLabel}>Tổng Lead</Text>
              </View>
              <View style={styles.managerMetricDivider} />
              <View style={styles.managerMetric}>
                <Text style={styles.managerMetricValue}>{counts.hot}</Text>
                <Text style={styles.managerMetricLabel}>Ưu tiên HOT</Text>
              </View>
              <View style={styles.managerMetricDivider} />
              <View style={styles.managerMetric}>
                <Text style={styles.managerMetricValue}>{counts.overdue}</Text>
                <Text style={styles.managerMetricLabel}>Quá hạn</Text>
              </View>
            </View>
          </View>
        ) : null}

        <SearchBar
          value={query}
          onChangeText={updateQuery}
          placeholder={account.role === 'Manager' ? 'Tìm trong tất cả Lead' : 'Tìm theo tên, số điện thoại, email'}
        />

        {loadError ? <FeedbackBanner type="error" message={loadError} /> : null}

        <LeadListControls
          filterCount={filterCount}
          sortBy={sortBy}
          onFilterPress={() => setSheetMode('filter')}
          onSortPress={() => setSheetMode('sort')}
        />

        <LeadFilterTabs activeTab={activeTab} onChange={selectTab} counts={counts} />

        <SectionHeading
          compact
          title={account.role === 'Staff' ? `${sortedLeads.length} Lead được giao` : `${sortedLeads.length} leads`}
          actionLabel={account.role === 'Staff' ? undefined : 'Nhập CSV'}
          onAction={() => router.push({ pathname: '/lead/create', params: { mode: 'csv' } } as unknown as Href)}
        />

        {visibleLeads.length > 0 ? (
          visibleLeads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              showOwner
              maskPhone={account.role === 'Staff'}
              stageLabel={lead.stage.toUpperCase()}
              onPress={openLead}
            />
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Không tìm thấy Lead</Text>
            <Text style={styles.emptyText}>Thử đổi từ khóa hoặc điều kiện lọc.</Text>
          </View>
        )}

        <ListPagination
          loaded={visibleLeads.length}
          total={sortedLeads.length}
          page={Math.max(1, Math.ceil(visibleLeads.length / PAGE_SIZE))}
          sortLabel={SORT_LABELS[sortBy]}
          onLoadMore={() => setPageSize((size) => size + PAGE_SIZE)}
        />
      </ScrollView>

      <BottomNavigation
        activeKey="leads"
        tabs={(account.role === 'Admin' ? ADMIN_TABS : account.role === 'Manager' ? MANAGER_TABS : DEFAULT_TABS).map((tab) =>
          tab.key === 'notifications' ? { ...tab, badgeCount: getUnreadNotificationCount() } : tab,
        )}
        onChange={(key) => {
          if (key === 'dashboard') navigate('/dashboard');
          else if (key === 'modules') navigate('/modules');
          else if (key === 'assignment') navigate('/assignment');
          else if (key === 'activities') {
            navigate('/(tabs)/activities');
          }
          else if (key === 'notifications') {
            navigate('/(tabs)/notifications');
          }
          else if (key === 'profile') {
            navigate('/(tabs)/profile');
          }
          else if (key !== 'leads') {
            Alert.alert('Đang phát triển', 'Màn hình này sẽ được bổ sung trong phiên bản tiếp theo.');
          }
        }}
      />

      <LeadFiltersSheet
        mode={sheetMode}
        stageFilter={stageFilter}
        emailOnly={emailOnly}
        sortBy={sortBy}
        onClose={() => setSheetMode(null)}
        onClearFilters={() => {
          setStageFilter('all');
          setEmailOnly(false);
          setPageSize(PAGE_SIZE);
          setSheetMode(null);
        }}
        onStageChange={(stage) => {
          setStageFilter(stage);
          setPageSize(PAGE_SIZE);
        }}
        onEmailOnlyChange={() => {
          setEmailOnly((value) => !value);
          setPageSize(PAGE_SIZE);
        }}
        onSortChange={(sort) => {
          setSortBy(sort);
          setPageSize(PAGE_SIZE);
          setSheetMode(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xl },
  managerSummary: {
    padding: spacing.lg,
    gap: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  managerSummaryHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  managerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  managerIconText: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  managerSummaryCopy: { flex: 1, gap: 4 },
  managerTitle: { color: '#FFFFFF', fontSize: font.body, fontWeight: '800' },
  managerDescription: { color: 'rgba(255,255,255,0.82)', fontSize: 12, lineHeight: 17 },
  managerMetrics: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  managerMetric: { flex: 1, gap: 2 },
  managerMetricValue: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  managerMetricLabel: { color: 'rgba(255,255,255,0.78)', fontSize: 11 },
  managerMetricDivider: { width: StyleSheet.hairlineWidth, height: 34, backgroundColor: 'rgba(255,255,255,0.35)', marginHorizontal: spacing.sm },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  emptyTitle: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  emptyText: { color: colors.inkSoft, fontSize: font.small, marginTop: spacing.xs, textAlign: 'center' },
});
