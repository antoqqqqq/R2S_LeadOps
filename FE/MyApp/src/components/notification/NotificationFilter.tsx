import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import type { NotificationReadFilter } from '../../types/notification';

export type { NotificationReadFilter } from '../../types/notification';

type Props = {
  activeFilter: NotificationReadFilter;
  unreadCount: number;
  onChange: (filter: NotificationReadFilter) => void;
};

const FILTERS: { key: NotificationReadFilter; label: string }[] = [
  { key: 'unread', label: 'Chưa đọc' },
  { key: 'read', label: 'Đã đọc' },
];

export function NotificationFilter({ activeFilter, unreadCount, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {FILTERS.map((filter) => {
        const selected = activeFilter === filter.key;
        const label = filter.key === 'unread' ? `${filter.label} · ${unreadCount}` : filter.label;
        return (
          <Pressable
            key={filter.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(filter.key)}
            style={[styles.tab, selected && styles.selected]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  tab: { minHeight: 40, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  selected: { backgroundColor: colors.primaryTint, borderColor: colors.primarySoft },
  label: { color: colors.inkSoft, fontSize: font.small, fontWeight: '600' },
  selectedLabel: { color: colors.primary },
});
