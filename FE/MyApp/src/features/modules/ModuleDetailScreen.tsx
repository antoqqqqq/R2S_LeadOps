import type { ComponentType } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ModuleInfoBanner } from '../../components/modules/ModuleInfoBanner';
import { colors, font, spacing } from '../../theme';
import { CustomersModuleScreen } from './screens/CustomersModuleScreen';
import { IntegrationsModuleScreen } from './screens/IntegrationsModuleScreen';
import { OrganizationSettingsModuleScreen } from './screens/OrganizationSettingsModuleScreen';
import { OrganizationsModuleScreen } from './screens/OrganizationsModuleScreen';
import { PipelineModuleScreen } from './screens/PipelineModuleScreen';
import { RolesModuleScreen } from './screens/RolesModuleScreen';
import { UsersModuleScreen } from './screens/UsersModuleScreen';
import { WorkflowsModuleScreen } from './screens/WorkflowsModuleScreen';

const MODULE_PAGES: Record<string, ComponentType> = {
  users: UsersModuleScreen,
  roles: RolesModuleScreen,
  customers: CustomersModuleScreen,
  pipelines: PipelineModuleScreen,
  workflows: WorkflowsModuleScreen,
  integrations: IntegrationsModuleScreen,
  organizations: OrganizationsModuleScreen,
  settings: OrganizationSettingsModuleScreen,
};

type Props = { moduleId: string };

export function ModuleDetailScreen({ moduleId }: Props) {
  const Page = MODULE_PAGES[moduleId];

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <ModuleInfoBanner
        title="Dữ liệu và thao tác quản trị"
        description="Chức năng đã có API sẽ đọc/ghi trực tiếp với backend; mục chưa có API vẫn hiển thị rõ là minh họa."
      />
      {Page ? (
        <Page />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Không tìm thấy mô-đun</Text>
          <Text style={styles.emptyText}>Mô-đun này không tồn tại hoặc chưa được cấu hình.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  empty: { padding: spacing.lg, borderRadius: 16, backgroundColor: colors.surface },
  emptyTitle: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  emptyText: { color: colors.inkSoft, fontSize: font.small, marginTop: spacing.xs },
});
