import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tone, colors, font, radius, spacing, tones } from '../../theme';

type Props = {
  label: string; // vd. "Ưu tiên"
  value: number | string; // vd. 5
  caption?: string; // vd. "HOT"
  tone?: Tone; // màu nhấn
  onPress?: () => void; // nhấn để mở danh sách lead tương ứng
};

export function MetricCard({ label, value, caption, tone = 'neutral', onPress }: Props) {
  const t = tones[tone];
  const content = (
    <>
      <View style={[styles.accent, { backgroundColor: t.fg }]} />
      <Text style={styles.label} numberOfLines={1}>
        {label}
        {caption ? <Text style={{ color: t.fg, fontWeight: '700' }}> ({caption})</Text> : null}
      </Text>
      <Text style={styles.value}>{value}</Text>
    </>
  );

  if (!onPress) return <View style={styles.card}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.primaryTint }]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: spacing.lg },
  accent: { width: 24, height: 4, borderRadius: 2, marginBottom: spacing.sm },
  label: { fontSize: font.small, color: colors.inkSoft, fontWeight: '600' },
  value: { fontSize: 30, fontWeight: '800', color: colors.ink, marginTop: 2 },
});
