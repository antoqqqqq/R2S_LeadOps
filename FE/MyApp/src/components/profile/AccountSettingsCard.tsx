import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  onChangePassword: () => void;
  onManageDevices: () => void;
};

const ITEMS = [
  { key: 'password', title: 'Đổi mật khẩu', subtitle: 'Cập nhật mật khẩu đăng nhập', icon: '⌑' },
  { key: 'devices', title: 'Thiết bị và phiên đăng nhập', subtitle: 'Quản lý thiết bị đang đăng nhập', icon: '▣' },
] as const;

export function AccountSettingsCard({ onChangePassword, onManageDevices }: Props) {
  const actions = { password: onChangePassword, devices: onManageDevices };
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Tài khoản</Text>
      {ITEMS.map((item, index) => (
        <Pressable
          key={item.key}
          onPress={actions[item.key]}
          accessibilityRole="button"
          style={[styles.row, index === ITEMS.length - 1 && styles.lastRow]}
        >
          <View style={styles.icon}><Text style={styles.iconText}>{item.icon}</Text></View>
          <View style={styles.copy}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  heading: { color: colors.ink, fontSize: font.body, fontWeight: '800', marginBottom: spacing.xs },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  lastRow: { borderBottomWidth: 0 },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: colors.canvas },
  iconText: { color: colors.inkSoft, fontSize: font.body },
  copy: { flex: 1, gap: 2 },
  title: { color: colors.ink, fontSize: font.body, fontWeight: '600' },
  subtitle: { color: colors.inkSoft, fontSize: font.small },
  chevron: { color: colors.inkSoft, fontSize: 24 },
});
