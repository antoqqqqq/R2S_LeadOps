import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../common/BottomSheet';
import {
  ORGANIZATION_MONTHS,
} from '../../constants/organization';
import type { OrganizationMonth } from '../../types/dashboard';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  month: OrganizationMonth;
  onMonthChange: (month: OrganizationMonth) => void;
};

type Picker = 'month' | null;

export function OrganizationScopeSelector({ month, onMonthChange }: Props) {
  const [picker, setPicker] = useState<Picker>(null);
  const options = ORGANIZATION_MONTHS.map((value) => ({ value, label: value }));

  return (
    <>
      <View style={styles.root}>
        <Pressable onPress={() => setPicker('month')} accessibilityRole="button" style={styles.selector}>
          <Text style={styles.icon}>▦</Text>
          <Text style={styles.value}>{month}</Text>
          <Text style={styles.chevron}>⌄</Text>
        </Pressable>
        <View accessibilityLabel="Phạm vi: toàn tổ chức" style={styles.selector}>
          <Text style={styles.icon}>⌖</Text>
          <Text style={styles.value} numberOfLines={1}>Toàn tổ chức</Text>
          <Text style={styles.lock}>▣</Text>
        </View>
      </View>
      <BottomSheet
        visible={picker !== null}
        onClose={() => setPicker(null)}
        title="Chọn thời gian"
      >
        {options.map((option) => (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            onPress={() => {
              onMonthChange(option.value as OrganizationMonth);
              setPicker(null);
            }}
            style={styles.option}
          >
            <Text style={[styles.optionText, option.value === month && styles.selected]}>
              {option.label}
            </Text>
            {option.value === month ? <Text style={styles.check}>✓</Text> : null}
          </Pressable>
        ))}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', gap: spacing.sm },
  selector: { flex: 1, minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface },
  icon: { color: colors.primary, fontSize: font.body },
  value: { flex: 1, color: colors.ink, fontSize: font.small, fontWeight: '600' },
  chevron: { color: colors.inkSoft, fontSize: 16 },
  lock: { color: colors.inkSoft, fontSize: 14 },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  optionText: { color: colors.ink, fontSize: font.body },
  selected: { color: colors.primary, fontWeight: '700' },
  check: { color: colors.primary, fontSize: font.body, fontWeight: '800' },
});
