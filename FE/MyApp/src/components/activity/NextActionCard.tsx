import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing, tones } from '../../theme';
import type { NextActionRecord } from '../../types/activity';

type Props = {
  action?: NextActionRecord;
  onPress?: () => void;
};

export function NextActionCard({ action, onPress }: Props) {
  if (!action) return null;

  const date = new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(action.at);

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      disabled={!onPress}
      style={styles.card}
    >
      <View style={styles.header}>
        <Text style={styles.heading}>Hành động tiếp theo</Text>
        <View style={styles.status}><Text style={styles.statusText}>Đã lên lịch</Text></View>
      </View>
      <Text style={styles.date}>{date}</Text>
      <Text style={styles.owner}>Lịch theo dõi · {action.ownerName}</Text>
      <Text style={styles.title}>{action.title}</Text>
      {onPress ? <Text style={styles.action}>Xem lịch chăm sóc  ›</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  heading: { color: colors.ink, fontSize: font.body, fontWeight: '800' },
  status: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.pill, backgroundColor: tones.success.bg },
  statusText: { color: tones.success.fg, fontSize: font.small, fontWeight: '700' },
  date: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  owner: { color: colors.inkSoft, fontSize: font.small },
  title: { color: colors.ink, fontSize: font.small, lineHeight: 20 },
  action: { color: colors.primary, fontSize: font.small, fontWeight: '700', marginTop: spacing.xs },
});
