import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, font, spacing } from '../../theme';

type Props = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
  style?: ViewStyle;
};

export function SectionHeading({ title, subtitle, actionLabel, onAction, compact = false, style }: Props) {
  return (
    <View style={[styles.row, !compact && styles.withSpacing, style]}>
      <View style={styles.copy}>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {actionLabel ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  withSpacing: { marginBottom: spacing.md },
  copy: { flex: 1 },
  title: { fontSize: font.title, fontWeight: '800', color: colors.ink },
  subtitle: { fontSize: font.small, color: colors.inkSoft, marginTop: 1 },
  action: { fontSize: font.label, fontWeight: '700', color: colors.primary },
});
