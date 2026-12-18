import { StyleSheet, Text, View } from 'react-native';
import type { StaffProfile } from '../../types/profile';
import { colors, font, radius, spacing, tones } from '../../theme';

type Props = { profile: StaffProfile };

export function StaffProfileCard({ profile }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.initials}>{profile.initials}</Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.name}>{profile.fullName}</Text>
        <Text style={styles.email}>{profile.email}</Text>
        <View style={styles.status}>
          <View style={styles.dot} />
          <Text style={styles.statusText}>Đang hoạt động</Text>
        </View>
      </View>
      <View style={styles.role}><Text style={styles.roleText}>{profile.role}</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  avatar: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 29, backgroundColor: colors.primary },
  initials: { color: colors.surface, fontSize: font.title, fontWeight: '800' },
  copy: { flex: 1, gap: spacing.xs },
  name: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  email: { color: colors.inkSoft, fontSize: font.small },
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: tones.success.fg },
  statusText: { color: tones.success.fg, fontSize: 11, fontWeight: '600' },
  role: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.pill, backgroundColor: colors.primaryTint },
  roleText: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
});
