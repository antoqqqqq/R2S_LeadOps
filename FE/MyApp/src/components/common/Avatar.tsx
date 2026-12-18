import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = { name: string; uri?: string | null; size?: number };

const PALETTE = ['#0E6B6F', '#7A4E9E', '#B25E1F', '#2F6DB5', '#8A3B55', '#4F7A2B'];

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function colorFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export function Avatar({ name, uri, size = 40 }: Props) {
  const base = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={base} accessibilityLabel={name} />;
  return (
    <View style={[styles.fallback, base, { backgroundColor: colorFor(name) }]} accessibilityLabel={name}>
      <Text style={[styles.initials, { fontSize: size * 0.4 }]}>{getInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#fff', fontWeight: '700' },
});
