import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ManagementSummaryCard } from '../../components/dashboard/ManagementSummaryCard';
import { ADMIN_MODULES as MODULES } from '../../constants/modules';
import { BottomNavigation, ADMIN_TABS } from '../../components/layout/BottomNavigation';
import { StackHeader } from '../../components/layout/StackHeader';
import { getUnreadNotificationCount } from '../../services/notificationService';
import { colors, font, spacing } from '../../theme';
import { ModuleDetailScreen } from './ModuleDetailScreen';

export default function ModulesScreen() {
  const router = useRouter();
  const { module } = useLocalSearchParams<{ module?: string }>();
  const selectedModule = MODULES.find((item) => item.id === module);
  const openModule = (id: string) => router.push(`/modules?module=${id}` as Href);
  const navigate = (path: string) => router.push(path as Href);

  return (
    <View style={styles.screen}>
      <StackHeader
        title={selectedModule?.title ?? 'Mô-đun'}
        subtitle="Quản lý tổ chức"
        onBack={() => selectedModule ? router.replace('/modules') : router.back()}
      />
      {selectedModule ? (
        <ModuleDetailScreen moduleId={selectedModule.id} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.description}>
            Chọn một mô-đun để xem dữ liệu và công cụ quản lý. Các thay đổi demo chưa được lưu vào Backend.
          </Text>
          <View style={styles.grid}>
            {MODULES.map((item) => (
              <View key={item.id} style={styles.cell}>
                <ManagementSummaryCard item={item} onPress={openModule} />
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      <BottomNavigation
        activeKey="modules"
        tabs={ADMIN_TABS.map((tab) => tab.key === 'notifications'
          ? { ...tab, badgeCount: getUnreadNotificationCount() }
          : tab)}
        onChange={(key) => {
          if (key === 'dashboard') navigate('/dashboard');
          else if (key === 'leads') navigate('/leads');
          else if (key === 'assignment') navigate('/assignment');
          else if (key === 'notifications') navigate('/notifications');
          else if (key === 'profile') navigate('/profile');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  description: { color: colors.inkSoft, fontSize: font.small, lineHeight: 19, marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -spacing.xs },
  cell: { width: '50%', paddingHorizontal: spacing.xs, paddingBottom: spacing.sm },
});
