import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  label: string;
  hint?: string; // chữ nhỏ cạnh nhãn (vd. mã stage, phần trăm)
  value: number;
  max: number; // giá trị lớn nhất trong nhóm, để tính độ dài thanh
  color: string;
  onPress?: () => void;
};

/** Một dòng "nhãn — thanh — số" dùng chung cho LeadStageOverview và LeadSourceOverview. */
export function BarRow({ label, hint, value, max, color, onPress }: Props) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  const body = (
    <View style={styles.row}>
      <View style={styles.labelBox}>
        <Text style={styles.label} numberOfLines={1}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View style={styles.track}>
        <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: 5, minWidth: value > 0 ? 6 : 0 }} />
      </View>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}: ${value}`}>
      {body}
    </Pressable>
  ) : (
    body
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 36 },
  labelBox: { width: 96 },
  label: { fontSize: font.label, fontWeight: '600', color: colors.ink },
  hint: { fontSize: 11, color: colors.inkSoft },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: colors.canvas, overflow: 'hidden' },
  value: { width: 30, textAlign: 'right', fontSize: font.body, fontWeight: '800', color: colors.ink },
});
