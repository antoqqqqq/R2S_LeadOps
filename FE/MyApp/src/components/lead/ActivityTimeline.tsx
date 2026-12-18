import { StyleSheet, Text, View } from 'react-native';
import { Tone, colors, font, spacing, tones } from '../../theme';
import { formatWhen } from './dateUtils';
import type { Activity, ActivityType } from '../../types/lead';

export const ACTIVITY_TYPES: { key: ActivityType; label: string; glyph: string; tone: Tone }[] = [
  { key: 'call', label: 'Cuộc gọi', glyph: '☎', tone: 'primary' },
  { key: 'message', label: 'Tin nhắn', glyph: '✉', tone: 'info' },
  { key: 'email', label: 'Email', glyph: '@', tone: 'info' },
  { key: 'meeting', label: 'Cuộc họp', glyph: '◉', tone: 'success' },
  { key: 'note', label: 'Ghi chú', glyph: '✎', tone: 'neutral' },
  { key: 'follow_up', label: 'Theo dõi', glyph: '◷', tone: 'warning' },
];
export const activityMeta = (k: ActivityType) => ACTIVITY_TYPES.find((a) => a.key === k) ?? ACTIVITY_TYPES[0];

/* ---------- ActivityItem ---------- */
type ItemProps = { item: Activity; isLast?: boolean };

export function ActivityItem({ item, isLast }: ItemProps) {
  const meta = activityMeta(item.type);
  const t = tones[meta.tone];
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: t.bg, borderColor: t.border }]}>
          <Text style={{ color: t.fg, fontWeight: '800' }}>{meta.glyph}</Text>
        </View>
        {!isLast ? <View style={styles.line} /> : null}
      </View>
      <View style={[styles.body, !isLast && { paddingBottom: spacing.lg }]}>
        <View style={styles.head}>
          <Text style={styles.title}>{item.title ?? meta.label}</Text>
          <Text style={styles.time}>{formatWhen(item.at)}</Text>
        </View>
        {item.content ? <Text style={styles.content}>{item.content}</Text> : null}
        <Text style={styles.sub}>
          {[item.authorName, item.durationMin ? `${item.durationMin} phút` : null].filter(Boolean).join(' • ')}
        </Text>
      </View>
    </View>
  );
}

/* ---------- ActivityTimeline ---------- */
type Props = { items: Activity[]; emptyText?: string };

export function ActivityTimeline({ items, emptyText = 'Chưa có hoạt động nào. Ghi nhận cuộc gọi hoặc ghi chú đầu tiên.' }: Props) {
  if (!items.length) return <Text style={styles.empty}>{emptyText}</Text>;
  const sorted = [...items].sort((a, b) => b.at.getTime() - a.at.getTime());
  return (
    <View>
      {sorted.map((it, i) => (
        <ActivityItem key={it.id} item={it} isLast={i === sorted.length - 1} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  rail: { alignItems: 'center', width: 34 },
  dot: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, backgroundColor: colors.line, marginTop: 2 },
  body: { flex: 1 },
  head: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  title: { flex: 1, fontSize: font.body, fontWeight: '700', color: colors.ink },
  time: { fontSize: font.small, color: colors.inkSoft },
  content: { fontSize: font.body, color: colors.ink, marginTop: 4, lineHeight: 21 },
  sub: { fontSize: font.small, color: colors.inkSoft, marginTop: 4 },
  empty: { fontSize: font.body, color: colors.inkSoft, textAlign: 'center', padding: spacing.xl, lineHeight: 22 },
});
