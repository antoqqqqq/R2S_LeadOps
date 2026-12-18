import { StyleSheet, Text, View } from 'react-native';
import type { OrganizationMetrics } from '../../types/dashboard';
import { colors, font, radius, spacing } from '../../theme';
import { ConversionFunnel } from './ConversionFunnel';

type Props = { metrics: OrganizationMetrics };

export function OrganizationPerformanceCard({ metrics }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>Hiệu suất tổ chức</Text>
          <Text style={styles.subtitle}>Từ lead đến khách hàng mới</Text>
        </View>
        <Text style={styles.glyph}>↗</Text>
      </View>
      <ConversionFunnel metrics={metrics} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: spacing.lg },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: colors.ink, fontSize: font.body, fontWeight: '800' },
  subtitle: { color: colors.inkSoft, fontSize: font.small, marginTop: 2 },
  glyph: { color: colors.primary, fontSize: 24, fontWeight: '800' },
});
