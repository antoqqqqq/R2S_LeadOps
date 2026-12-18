import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import type { ManagementSummary } from '../../types/dashboard';

export type { ManagementSummary } from '../../types/dashboard';

type Props = { item: ManagementSummary; onPress: (id: string) => void };

export function ManagementSummaryCard({ item, onPress }: Props) {
  return (
    <Pressable onPress={() => onPress(item.id)} accessibilityRole="button" style={styles.card}>
      <View style={styles.top}>
        <View style={styles.icon}><Text style={styles.glyph}>{item.glyph}</Text></View>
        <Text style={styles.chevron}>›</Text>
      </View>
      <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
      <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
      {item.meta ? <Text style={styles.meta} numberOfLines={1}>{item.meta}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 142, justifyContent: 'flex-start', padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  icon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: colors.primaryTint },
  glyph: { color: colors.primary, fontSize: 17, fontWeight: '800' },
  chevron: { color: colors.inkSoft, fontSize: 21 },
  title: { color: colors.ink, fontSize: font.small, fontWeight: '800', lineHeight: 18 },
  description: { color: colors.inkSoft, fontSize: 11, lineHeight: 16, marginTop: spacing.xs },
  meta: { color: colors.primary, fontSize: 11, fontWeight: '700', marginTop: spacing.sm },
});
