import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing, tones } from '../../theme';
import { STAGES } from '../lead/StageBadge';
import type { Stage } from '../../types/lead';
import { BarRow } from './BarRow';

type Props = {
  counts: Partial<Record<Stage, number>>; // vd. { NEW: 6, HOT: 5, WON: 8 }; stage thiếu = 0
  onPressStage?: (stage: Stage) => void;
};

export function LeadStageOverview({ counts, onPressStage }: Props) {
  const max = Math.max(0, ...STAGES.map((s) => counts[s.key] ?? 0));
  return (
    <View style={styles.card}>
      {STAGES.map((s) => (
        <BarRow
          key={s.key}
          label={s.key}
          hint={s.label}
          value={counts[s.key] ?? 0}
          max={max}
          color={tones[s.tone].fg}
          onPress={onPressStage ? () => onPressStage(s.key) : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: spacing.lg, gap: 2 },
});
