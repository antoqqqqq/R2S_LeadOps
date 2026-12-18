import { StyleSheet, Text, View } from 'react-native';
import type { StaffProfile } from '../../types/profile';
import { colors, font, radius, spacing } from '../../theme';

type Props = { profile: StaffProfile };

const rows = [
  { key: 'role', label: 'Vai trò', icon: '♙' },
  { key: 'organization', label: 'Tổ chức', icon: '⌂' },
  { key: 'team', label: 'Nhóm', icon: '♧' },
  { key: 'manager', label: 'Quản lý trực tiếp', icon: '♙' },
] as const;

export function StaffWorkInfoCard({ profile }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Thông tin công việc</Text>
      {rows.map((row, index) => (
        <View key={row.key} style={[styles.row, index === rows.length - 1 && styles.lastRow]}>
          <View style={styles.icon}><Text style={styles.iconText}>{row.icon}</Text></View>
          <View style={styles.copy}>
            <Text style={styles.label}>{row.label}</Text>
            <Text style={styles.value}>{profile[row.key]}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  heading: { color: colors.ink, fontSize: font.body, fontWeight: '800', marginBottom: spacing.sm },
  row: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  lastRow: { borderBottomWidth: 0 },
  icon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: colors.canvas },
  iconText: { color: colors.inkSoft, fontSize: font.body },
  copy: { flex: 1, gap: 2 },
  label: { color: colors.inkSoft, fontSize: font.small },
  value: { color: colors.ink, fontSize: font.body, fontWeight: '600' },
});
