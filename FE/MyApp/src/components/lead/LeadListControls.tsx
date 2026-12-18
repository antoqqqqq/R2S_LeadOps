import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import type { LeadSort } from '../../types/lead';
import { LEAD_SORT_LABELS } from '../../constants/leads';

export type { LeadSort } from '../../types/lead';

type Props = {
  filterCount: number;
  sortBy: LeadSort;
  onFilterPress: () => void;
  onSortPress: () => void;
};

export function LeadListControls({ filterCount, sortBy, onFilterPress, onSortPress }: Props) {
  return (
    <View style={styles.row}>
      <Pressable onPress={onFilterPress} accessibilityRole="button" style={styles.control}>
        <Text style={styles.icon}>☷</Text>
        <Text style={styles.label}>Bộ lọc{filterCount > 0 ? ` · ${filterCount}` : ''}</Text>
      </Pressable>
      <Pressable onPress={onSortPress} accessibilityRole="button" style={[styles.control, styles.sort]}>
        <Text style={styles.label} numberOfLines={1}>{LEAD_SORT_LABELS[sortBy]}</Text>
        <Text style={styles.icon}>⌄</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  control: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  sort: { flex: 1, justifyContent: 'space-between' },
  label: { fontSize: font.small, fontWeight: '600', color: colors.ink },
  icon: { fontSize: 17, color: colors.inkSoft },
});
