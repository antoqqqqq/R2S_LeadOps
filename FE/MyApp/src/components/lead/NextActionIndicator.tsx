import { StyleSheet, Text, View } from 'react-native';
import { Tone, font, radius, spacing, tones } from '../../theme';
import { dayDiff, formatDate, formatTime } from './dateUtils';

export function describeNextAction(date?: Date | null, now: Date = new Date()): { label: string; tone: Tone; overdue: boolean } {
  if (!date) return { label: 'Chưa đặt lịch', tone: 'neutral', overdue: false };
  const diff = dayDiff(date, now);
  const past = date.getTime() < now.getTime();
  if (diff < 0) return { label: `Quá hạn ${-diff} ngày`, tone: 'error', overdue: true };
  if (diff === 0 && past) return { label: `Quá hạn từ ${formatTime(date)}`, tone: 'error', overdue: true };
  if (diff === 0) return { label: `Hôm nay ${formatTime(date)}`, tone: 'warning', overdue: false };
  if (diff === 1) return { label: `Ngày mai ${formatTime(date)}`, tone: 'primary', overdue: false };
  return { label: `${formatDate(date)} ${formatTime(date)}`, tone: 'primary', overdue: false };
}

type Props = { date?: Date | null; variant?: 'pill' | 'text'; now?: Date };

export function NextActionIndicator({ date, variant = 'pill', now }: Props) {
  const d = describeNextAction(date, now);
  const t = tones[d.tone];
  const glyph = d.overdue ? '!' : '◷';
  if (variant === 'text') {
    return (
      <Text style={{ fontSize: font.small, fontWeight: '600', color: t.fg }}>
        {glyph} {d.label}
      </Text>
    );
  }
  return (
    <View style={[styles.pill, { backgroundColor: t.bg, borderColor: t.border }]} accessibilityLabel={`Chăm sóc tiếp: ${d.label}`}>
      <Text style={{ fontSize: font.small, fontWeight: '600', color: t.fg }}>
        {glyph} {d.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
  },
});
