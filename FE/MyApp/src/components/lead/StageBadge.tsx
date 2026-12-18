import { StyleSheet, Text, View } from 'react-native';
import type { Tone } from '../../theme';
import { font, radius, spacing, tones } from '../../theme';
import type { Stage } from '../../types/lead';

/** Thứ tự = thứ tự cột trong pipeline. */
export const STAGES = [
  { key: 'new', label: 'Mới', tone: 'neutral' },
  { key: 'nurture', label: 'Đã liên hệ', tone: 'info' },
  { key: 'warm', label: 'Đủ điều kiện', tone: 'primary' },
  { key: 'hot', label: 'Báo giá', tone: 'warning' },
  { key: 'sale', label: 'Thương lượng', tone: 'warning' },
  { key: 'won', label: 'Thắng', tone: 'success' },
  { key: 'lost', label: 'Thua', tone: 'error' },
] as const satisfies readonly {
  key: Stage;
  label: string;
  tone: Tone;
}[];

export const stageOf = (key: Stage) =>
  STAGES.find((s) => s.key === key) ?? STAGES[0];

type Props = {
  stage: Stage;
  label?: string;
  size?: 'sm' | 'md';
};

export function StageBadge({ stage, label, size = 'md' }: Props) {
  const s = stageOf(stage);
  const t = tones[s.tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: t.bg, borderColor: t.border },
        size === 'sm' && {
          paddingHorizontal: spacing.sm,
          paddingVertical: 1,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: t.fg },
          size === 'sm' && { fontSize: 12 },
        ]}
      >
        {label ?? s.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
  },
  text: {
    fontSize: font.small,
    fontWeight: '600',
  },
});