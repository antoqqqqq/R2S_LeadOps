import { StyleSheet, Text, View } from 'react-native';
import { Tone, font, radius, spacing, tones } from '../../theme';

export type Status = 'active' | 'locked' | 'draft' | 'paused' | 'archived';

const MAP: Record<Status, { label: string; tone: Tone }> = {
  active: { label: 'Đang hoạt động', tone: 'success' },
  locked: { label: 'Đã khóa', tone: 'error' },
  draft: { label: 'Nháp', tone: 'neutral' },
  paused: { label: 'Tạm dừng', tone: 'warning' },
  archived: { label: 'Đã lưu trữ', tone: 'neutral' },
};

type Props = { status: Status; label?: string };

export function StatusBadge({ status, label }: Props) {
  const { label: defaultLabel, tone } = MAP[status];
  const t = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg, borderColor: t.border }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <Text style={[styles.text, { color: t.fg }]}>{label ?? defaultLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
  },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  text: { fontSize: font.small, fontWeight: '600' },
});
