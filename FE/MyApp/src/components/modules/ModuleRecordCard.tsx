import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing, tones } from '../../theme';

type Props = {
  title: string;
  subtitle?: string;
  detail?: string;
  badge?: string;
  badgeTone?: keyof typeof tones;
  actionLabel?: string;
  onAction?: () => void;
};

export function ModuleRecordCard({
  title,
  subtitle,
  detail,
  badge,
  badgeTone = 'neutral',
  actionLabel,
  onAction,
}: Props) {
  const tone = tones[badgeTone];

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.copy}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {badge ? (
          <View style={[styles.badge, { backgroundColor: tone.bg, borderColor: tone.border }]}>
            <Text style={[styles.badgeText, { color: tone.fg }]}>{badge}</Text>
          </View>
        ) : null}
      </View>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  copy: { flex: 1, gap: 3 },
  title: { color: colors.ink, fontSize: font.small, fontWeight: '800' },
  subtitle: { color: colors.inkSoft, fontSize: 12, lineHeight: 17 },
  detail: { color: colors.inkSoft, fontSize: 11, lineHeight: 17 },
  badge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
  action: { alignSelf: 'flex-start', paddingVertical: spacing.xs },
  actionPressed: { opacity: 0.65 },
  actionText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
});
