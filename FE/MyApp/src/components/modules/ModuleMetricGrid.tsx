import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';

export type ModuleMetric = { label: string; value: string | number };

type Props = { items: ModuleMetric[] };

export function ModuleMetricGrid({ items }: Props) {
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <View key={item.label} style={styles.card}>
          <Text style={styles.value}>{item.value}</Text>
          <Text style={styles.label}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 74,
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  value: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  label: { color: colors.inkSoft, fontSize: 11, marginTop: spacing.xs },
});
