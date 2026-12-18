import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import type { ActivityFilter } from '../../types/activity';

export type { ActivityFilter } from '../../types/activity';

type Props = {
  activeTab: ActivityFilter;
  counts: Record<ActivityFilter, number>;
  onChange: (tab: ActivityFilter) => void;
};

const TABS: { key: ActivityFilter; label: string }[] = [
  { key: 'today', label: 'Hôm nay' },
  { key: 'overdue', label: 'Quá hạn' },
  { key: 'upcoming', label: 'Sắp tới' },
];

export function ActivityFilterTabs({ activeTab, counts, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {TABS.map((tab) => {
        const selected = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.key)}
            style={[styles.tab, selected && styles.selected]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>
              {tab.label} · {counts[tab.key]}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  tab: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.primarySoft, backgroundColor: colors.primaryTint },
  label: { color: colors.inkSoft, fontSize: font.small, fontWeight: '600' },
  selectedLabel: { color: colors.primary },
});
