import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  title: string; // vd. "Xem việc cần làm hôm nay"
  description?: string;
  glyph?: string;
  badgeCount?: number; // vd. số việc cần làm
  variant?: 'primary' | 'soft';
  onPress: () => void;
};

export function ActionCard({ title, description, glyph = '✓', badgeCount, variant = 'primary', onPress }: Props) {
  const solid = variant === 'primary';
  const fg = solid ? '#FFFFFF' : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        solid
          ? { backgroundColor: pressed ? colors.primaryPressed : colors.primary }
          : { backgroundColor: pressed ? colors.primarySoft : colors.primaryTint },
      ]}
    >
      <View style={[styles.glyphBox, { backgroundColor: solid ? 'rgba(255,255,255,0.18)' : colors.surface }]}>
        <Text style={{ color: fg, fontSize: 20, fontWeight: '800' }}>{glyph}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: fg }]}>{title}</Text>
        {description ? <Text style={[styles.desc, { color: fg, opacity: 0.85 }]}>{description}</Text> : null}
      </View>
      {badgeCount ? (
        <View style={styles.count}>
          <Text style={styles.countText}>{badgeCount}</Text>
        </View>
      ) : null}
      <Text style={{ color: fg, fontSize: 26 }}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.md, padding: spacing.lg, minHeight: 68 },
  glyphBox: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: font.body, fontWeight: '800' },
  desc: { fontSize: font.small, marginTop: 2 },
  count: { minWidth: 26, height: 26, borderRadius: 13, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  countText: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
