import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import { formatDate, formatMoney } from './dateUtils';
import { ScoreBar } from './Score';
import { StageBadge } from './StageBadge';
import type { Opportunity } from '../../types/lead';

type Props = { opportunity: Opportunity; onPress?: (o: Opportunity) => void };

export function OpportunityCard({ opportunity: o, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress?.(o)}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.head}>
        <Text style={styles.name} numberOfLines={2}>{o.name}</Text>
        <StageBadge stage={o.stage} size="sm" />
      </View>
      <Text style={styles.amount}>{formatMoney(o.amount)}</Text>
      <View style={styles.foot}>
        {o.expectedCloseAt ? <Text style={styles.small}>Dự kiến chốt {formatDate(o.expectedCloseAt)}</Text> : <View />}
        {o.probability != null ? <Text style={styles.small}>Khả năng {o.probability}%</Text> : null}
      </View>
      {o.probability != null ? (
        <View style={{ marginTop: spacing.sm }}>
          <ScoreBar value={o.probability} height={4} tone="primary" />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md },
  head: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.md },
  name: { flex: 1, fontSize: font.body, fontWeight: '700', color: colors.ink },
  amount: { fontSize: 22, fontWeight: '800', color: colors.primary, marginTop: spacing.sm },
  foot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  small: { fontSize: font.small, color: colors.inkSoft },
});
