import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '../../theme';

type Props = { label?: string; required?: boolean; error?: string; children: React.ReactNode };

/** Khung dùng chung: nhãn + dấu * + thông báo lỗi. */
export function FieldFrame({ label, required, error, children }: Props) {
  return (
    <View style={styles.wrap}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
        </Text>
      ) : null}
      {children}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  label: { fontSize: font.label, fontWeight: '600', color: colors.ink, marginBottom: spacing.xs },
  error: { fontSize: font.small, color: colors.danger, marginTop: spacing.xs },
});
