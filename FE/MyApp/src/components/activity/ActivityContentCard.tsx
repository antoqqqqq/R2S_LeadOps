import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing, tones } from '../../theme';
import type { ActivityRecord } from '../../types/activity';

type Props = { activity: ActivityRecord };

export function ActivityContentCard({ activity }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Nội dung</Text>
      <Text style={styles.content}>{activity.resultNote ?? activity.note}</Text>
      {activity.durationMin || activity.connected !== undefined ? (
        <View style={styles.footer}>
          {activity.durationMin ? (
            <Text style={styles.detail}>Thời lượng {activity.type === 'call' ? 'cuộc gọi' : 'hoạt động'}: {activity.durationMin} phút</Text>
          ) : null}
          {activity.connected !== undefined ? (
            <View style={[styles.status, activity.connected ? styles.connected : styles.notConnected]}>
              <Text style={[styles.statusText, { color: activity.connected ? tones.success.fg : tones.neutral.fg }]}>
                {activity.connected ? 'Đã kết nối' : 'Chưa kết nối'}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, gap: spacing.md },
  heading: { color: colors.ink, fontSize: font.body, fontWeight: '800' },
  content: { color: colors.ink, fontSize: font.body, lineHeight: 23 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingTop: spacing.md },
  detail: { color: colors.inkSoft, fontSize: font.small },
  status: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.pill },
  connected: { backgroundColor: tones.success.bg },
  notConnected: { backgroundColor: tones.neutral.bg },
  statusText: { fontSize: font.small, fontWeight: '700' },
});
