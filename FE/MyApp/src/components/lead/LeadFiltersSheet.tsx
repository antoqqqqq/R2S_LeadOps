import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../common/BottomSheet';
import type { LeadSort, Stage } from '../../types/lead';
import { LEAD_SORT_LABELS as SORT_LABELS, LEAD_STAGE_OPTIONS as STAGE_OPTIONS } from '../../constants/leads';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  mode: 'filter' | 'sort' | null;
  stageFilter: Stage | 'all';
  emailOnly: boolean;
  sortBy: LeadSort;
  onClose: () => void;
  onClearFilters: () => void;
  onStageChange: (stage: Stage | 'all') => void;
  onEmailOnlyChange: () => void;
  onSortChange: (sort: LeadSort) => void;
};

export function LeadFiltersSheet({
  mode,
  stageFilter,
  emailOnly,
  sortBy,
  onClose,
  onClearFilters,
  onStageChange,
  onEmailOnlyChange,
  onSortChange,
}: Props) {
  return (
    <BottomSheet
      visible={mode !== null}
      onClose={onClose}
      title={mode === 'filter' ? 'Lọc Leads' : 'Sắp xếp Leads'}
      actions={
        mode === 'filter' ? (
          <>
            <Pressable onPress={onClearFilters} style={styles.sheetSecondary}>
              <Text style={styles.sheetSecondaryText}>Xóa bộ lọc</Text>
            </Pressable>
            <Pressable onPress={onClose} style={styles.sheetPrimary}>
              <Text style={styles.sheetPrimaryText}>Xong</Text>
            </Pressable>
          </>
        ) : null
      }
    >
      {mode === 'filter' ? (
        <View style={styles.sheetContent}>
          <Text style={styles.sheetLabel}>Trạng thái</Text>
          {STAGE_OPTIONS.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => onStageChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: stageFilter === option.value }}
              style={styles.optionRow}
            >
              <Text style={styles.optionText}>{option.label}</Text>
              <Text style={styles.optionCheck}>{stageFilter === option.value ? '●' : '○'}</Text>
            </Pressable>
          ))}

          <Pressable
            onPress={onEmailOnlyChange}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: emailOnly }}
            style={[styles.optionRow, styles.emailOption]}
          >
            <Text style={styles.optionText}>Chỉ Lead có email</Text>
            <Text style={styles.optionCheck}>{emailOnly ? '✓' : ''}</Text>
          </Pressable>
        </View>
      ) : mode === 'sort' ? (
        <View style={styles.sheetContent}>
          {(Object.keys(SORT_LABELS) as LeadSort[]).map((value) => (
            <Pressable
              key={value}
              onPress={() => onSortChange(value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: sortBy === value }}
              style={styles.optionRow}
            >
              <Text style={styles.optionText}>{SORT_LABELS[value]}</Text>
              <Text style={styles.optionCheck}>{sortBy === value ? '●' : '○'}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetContent: { gap: spacing.xs },
  sheetLabel: { color: colors.inkSoft, fontSize: font.small, fontWeight: '700', marginBottom: spacing.xs },
  optionRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  emailOption: { borderTopWidth: 1, borderTopColor: colors.line, marginTop: spacing.sm, paddingTop: spacing.sm },
  optionText: { color: colors.ink, fontSize: font.body },
  optionCheck: { color: colors.primary, fontSize: font.body, fontWeight: '700' },
  sheetSecondary: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primaryTint,
  },
  sheetPrimary: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  sheetSecondaryText: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  sheetPrimaryText: { color: colors.surface, fontSize: font.small, fontWeight: '700' },
});
