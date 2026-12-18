import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import type { NotificationScope } from '../../types/notification';

const SCOPE_LABELS: Record<NotificationScope, string> = {
  all: 'Tất cả',
  leads: 'Lead',
  activities: 'Hoạt động',
  system: 'Hệ thống',
};

type Props = {
  scope: NotificationScope;
  onScopePress: () => void;
  onReadAll: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export function NotificationToolbar({ scope, onScopePress, onReadAll, disabled, loading = false }: Props) {
  return (
    <View style={styles.row}>
      <Pressable onPress={onScopePress} accessibilityRole="button" style={styles.scope}>
        <Text style={styles.scopeLabel}>{SCOPE_LABELS[scope]}</Text>
        <Text style={styles.chevron}>⌄</Text>
      </Pressable>
      <Pressable
        onPress={onReadAll}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled || loading, busy: loading }}
        style={styles.readAll}
      >
        {loading ? <ActivityIndicator size="small" color={colors.primary} /> : (
          <Text style={[styles.readAllLabel, (disabled || loading) && styles.disabled]}>Đọc tất cả</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scope: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  scopeLabel: { color: colors.ink, fontSize: font.small, fontWeight: '700' },
  chevron: { color: colors.inkSoft, fontSize: 16 },
  readAll: { minHeight: 40, justifyContent: 'center', paddingHorizontal: spacing.sm },
  readAllLabel: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  disabled: { color: colors.disabled },
});
