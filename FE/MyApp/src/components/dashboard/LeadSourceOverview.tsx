import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { BarRow } from './BarRow';

export type SourceCount = { source: string; count: number };

type Props = {
  data: SourceCount[]; // vd. [{ source: 'Website', count: 10 }, …]
  onPressSource?: (source: string) => void;
};

export function LeadSourceOverview({ data, onPressSource }: Props) {
  const sorted = [...data].sort((a, b) => b.count - a.count);
  const total = sorted.reduce((s, d) => s + d.count, 0);
  const max = sorted[0]?.count ?? 0;
  return (
    <View style={styles.card}>
      {sorted.map((d) => (
        <BarRow
          key={d.source}
          label={d.source}
          hint={total ? `${Math.round((d.count / total) * 100)}%` : undefined}
          value={d.count}
          max={max}
          color={colors.secondary}
          onPress={onPressSource ? () => onPressSource(d.source) : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: spacing.lg, gap: 2 },
});
