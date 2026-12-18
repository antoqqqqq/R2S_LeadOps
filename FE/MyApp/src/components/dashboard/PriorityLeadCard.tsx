import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing, tones } from '../../theme';
import { describeNextAction } from '../lead/NextActionIndicator';
import { StageBadge } from '../lead/StageBadge';
import { formatDate, formatTime } from '../lead/dateUtils';
import { maskPhoneNumber } from '../lead/phoneUtils';
import type { Stage } from '../../types/lead';

export type PriorityLeadCardProps = {
  fullName: string;
  phone?: string;
  stage: Stage;
  score: number;
  source?: string;
  ownerName?: string;
  lastActivityAt?: Date | null;
  nextTask?: { title: string; dueAt: Date } | null;
  onPress?: () => void; // xem chi tiết
  onCall?: () => void; // mặc định mở tel:
  onAddNote?: () => void;
  onUpdateStatus?: () => void;
  hidePhone?: boolean;
};

const short = (d: Date) => `${formatDate(d)} · ${formatTime(d)}`;

export function PriorityLeadCard(p: PriorityLeadCardProps) {
  const task = p.nextTask ? describeNextAction(p.nextTask.dueAt) : null;
  const t = task ? tones[task.tone] : null;

  const call = () => {
    if (p.onCall) return p.onCall();
    if (p.phone && !p.hidePhone) Linking.openURL(`tel:${p.phone.replace(/\s/g, '')}`).catch(() => {});
  };

  const meta = [p.source, p.ownerName].filter(Boolean).join(' · ');

  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" onPress={p.onPress} style={({ pressed }) => pressed && { opacity: 0.8 }}>
        <View style={styles.head}>
          <Text style={styles.name} numberOfLines={1}>{p.fullName}</Text>
          <StageBadge stage={p.stage} size="sm" />
        </View>
        <View style={styles.line}>
          {p.phone ? (
            <Text style={styles.phone}>{p.hidePhone ? maskPhoneNumber(p.phone) : p.phone}</Text>
          ) : <View />}
          <Text style={styles.score}>{Math.round(p.score)} điểm</Text>
        </View>
        {meta ? <Text style={styles.soft}>{meta}</Text> : null}
        {p.lastActivityAt ? <Text style={styles.soft}>Hoạt động cuối: {short(p.lastActivityAt)}</Text> : null}

        {p.nextTask && task && t ? (
          <View style={[styles.task, { backgroundColor: t.bg, borderColor: t.border }]}>
            <Text style={{ color: t.fg, fontSize: font.small, fontWeight: '700' }}>
              {task.overdue ? 'Quá hạn' : 'Sắp tới'} · {formatDate(p.nextTask.dueAt)}, {formatTime(p.nextTask.dueAt)} · {p.nextTask.title}
            </Text>
          </View>
        ) : null}
      </Pressable>

      <View style={styles.actions}>
        {!p.hidePhone && (p.phone || p.onCall) ? <Action label="Gọi" glyph="☎" primary onPress={call} /> : null}
        {p.onAddNote ? <Action label="Ghi chú" glyph="✎" onPress={p.onAddNote} /> : null}
        {p.onUpdateStatus ? <Action label="Trạng thái" glyph="⇄" onPress={p.onUpdateStatus} /> : null}
      </View>
    </View>
  );
}

function Action({ label, glyph, primary, onPress }: { label: string; glyph: string; primary?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        primary ? { backgroundColor: pressed ? colors.primaryPressed : colors.primary } : { backgroundColor: pressed ? colors.primarySoft : colors.primaryTint },
      ]}
    >
      <Text style={{ color: primary ? '#fff' : colors.primary, fontWeight: '700', fontSize: font.label }}>
        {glyph} {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  name: { flex: 1, fontSize: font.title, fontWeight: '800', color: colors.ink },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  phone: { fontSize: font.body, fontWeight: '600', color: colors.ink },
  score: { fontSize: font.body, fontWeight: '800', color: colors.secondary },
  soft: { fontSize: font.small, color: colors.inkSoft, marginTop: 3 },
  task: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginTop: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  action: { flex: 1, minHeight: 42, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
});
