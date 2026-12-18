import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ModuleRecordCard } from '../../../components/modules/ModuleRecordCard';
import { ROLE_ACCESS_EXAMPLES } from '../../../constants/moduleDemoData';
import { mockData } from '../../../data/mockdata';
import { colors, font, spacing } from '../../../theme';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Quản trị viên',
  MANAGER: 'Quản lý',
  STAFF: 'Nhân viên',
};

export function RolesModuleScreen() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  return (
    <View style={styles.content}>
      <Text style={styles.intro}>
        Vai trò và mô tả lấy từ snapshot. Chi tiết quyền truy cập bên dưới là gợi ý giao diện, chưa cấu hình trên Backend.
      </Text>
      {mockData.roles.map((role) => {
        const userCount = mockData.users.filter((user) => user.role_id === role.id).length;
        const expanded = selectedRole === role.code;
        const access = ROLE_ACCESS_EXAMPLES[role.code] ?? [];
        return (
          <View key={role.id} style={styles.role}>
            <ModuleRecordCard
              title={ROLE_LABELS[role.code] ?? role.code}
              subtitle={role.description}
              detail={`${userCount} tài khoản`}
              badge={role.code}
              badgeTone={role.code === 'ADMIN' ? 'primary' : 'neutral'}
              actionLabel={expanded ? 'Ẩn quyền mẫu' : 'Xem quyền mẫu'}
              onAction={() => setSelectedRole(expanded ? null : role.code)}
            />
            {expanded ? (
              <View style={styles.permissions}>
                <Text style={styles.permissionHeading}>Phạm vi gợi ý</Text>
                {access.map((item) => <Text key={item} style={styles.permission}>• {item}</Text>)}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  intro: { color: colors.inkSoft, fontSize: font.small, lineHeight: 19 },
  role: { gap: spacing.xs },
  permissions: {
    marginLeft: spacing.md,
    padding: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.primarySoft,
    gap: spacing.xs,
  },
  permissionHeading: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  permission: { color: colors.inkSoft, fontSize: 12, lineHeight: 18 },
});
