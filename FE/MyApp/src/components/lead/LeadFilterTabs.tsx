import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import type { LeadFilterTab } from '../../types/lead';

export type { LeadFilterTab } from '../../types/lead';

type Props = {
  activeTab: LeadFilterTab;
  onChange: (tab: LeadFilterTab) => void;
  counts: { all: number; hot: number; overdue: number };
};

const TABS: { key: LeadFilterTab; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'hot', label: 'HOT' },
  { key: 'overdue', label: 'Quá hạn' },
];

export function LeadFilterTabs({ activeTab, onChange, counts }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {TABS.map((tab) => {
        const selected = activeTab === tab.key;
        const count = counts[tab.key];
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.key)}
            style={[styles.tab, selected && styles.selected]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>
              {tab.label}{tab.key === 'all' ? '' : ` · ${count}`}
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
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  selected: { backgroundColor: colors.primaryTint, borderColor: colors.primarySoft },
  label: { color: colors.inkSoft, fontSize: font.small, fontWeight: '600' },
  selectedLabel: { color: colors.primary },
});
