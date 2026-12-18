import { StyleSheet, Text, View } from 'react-native';
import type { OrganizationMetrics } from '../../types/dashboard';
import { colors, font, radius, spacing } from '../../theme';

type Props = { metrics: OrganizationMetrics };

export function ConversionFunnel({ metrics }: Props) {
  const steps = [
    { label: 'Leads', value: metrics.leads, color: colors.primary },
    { label: 'Đủ điều kiện', value: metrics.qualifiedLeads, color: '#0E9F8A' },
    { label: 'Khách hàng mới', value: metrics.newCustomers, color: '#F59E0B' },
  ];

  return (
    <View style={styles.root}>
      {steps.map((step) => {
        const ratio = metrics.leads ? step.value / metrics.leads : 0;
        return (
          <View key={step.label} style={styles.step}>
            <View style={styles.row}>
              <Text style={styles.label}>{step.label}</Text>
              <Text style={styles.value}>{step.value.toLocaleString('vi-VN')}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: `${Math.max(ratio * 100, 4)}%`, backgroundColor: step.color }]} />
            </View>
            <Text style={styles.ratio}>{Math.round(ratio * 100)}% tổng leads</Text>
          </View>
        );
      })}
      <View style={styles.conversion}>
        <Text style={styles.conversionLabel}>Tỷ lệ chuyển đổi</Text>
        <Text style={styles.conversionValue}>{metrics.conversionRate}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md },
  step: { gap: spacing.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.inkSoft, fontSize: font.small, fontWeight: '600' },
  value: { color: colors.ink, fontSize: font.small, fontWeight: '800' },
  track: { height: 8, overflow: 'hidden', borderRadius: radius.pill, backgroundColor: colors.canvas },
  bar: { height: '100%', borderRadius: radius.pill },
  ratio: { color: colors.inkSoft, fontSize: 11 },
  conversion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs, padding: spacing.md, borderRadius: radius.sm, backgroundColor: colors.primaryTint },
  conversionLabel: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  conversionValue: { color: colors.primary, fontSize: font.body, fontWeight: '800' },
});
