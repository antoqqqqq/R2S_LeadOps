import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing, tones } from '../../theme';

type Props = { lastSyncTime: string };

export function SystemConnectionBanner({ lastSyncTime }: Props) {
  return (
    <View style={styles.banner}>
      <View style={styles.icon}><Text style={styles.check}>✓</Text></View>
      <View style={styles.copy}>
        <Text style={styles.title}>Hệ thống hoạt động ổn định</Text>
        <Text style={styles.description}>Đồng bộ dữ liệu lần cuối lúc {lastSyncTime}</Text>
      </View>
      <View style={styles.status}><View style={styles.dot} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radius.md, backgroundColor: tones.success.bg, borderWidth: 1, borderColor: tones.success.border },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: colors.surface },
  check: { color: tones.success.fg, fontSize: font.body, fontWeight: '800' },
  copy: { flex: 1, gap: 2 },
  title: { color: tones.success.fg, fontSize: font.small, fontWeight: '800' },
  description: { color: tones.success.fg, fontSize: 11 },
  status: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 5, backgroundColor: tones.success.border },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: tones.success.fg },
});
