import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { font, radius, spacing, tones } from '../../theme';

export type AlertSeverity = 'info' | 'success' | 'warning' | 'error';
const GLYPH: Record<AlertSeverity, string> = { info: 'i', success: '✓', warning: '!', error: '!' };

type Props = {
  severity?: AlertSeverity; // mức độ cảnh báo
  title: string; // vd. "3 lịch chăm sóc đã quá hạn"
  message?: string; // vd. "Ưu tiên gọi Nguyễn Minh Anh trước 11:00."
  actionLabel?: string; // vd. "Xem chi tiết"
  onAction?: () => void;
  onDismiss?: () => void;
};

/** Cảnh báo quan trọng ở Dashboard (có tiêu đề + nút chuyển tới danh sách). */
export function AlertBanner({ severity = 'warning', title, message, actionLabel, onAction, onDismiss }: Props) {
  const t = tones[severity];
  return (
    <View accessibilityRole="alert" style={[styles.box, { backgroundColor: t.bg, borderColor: t.border }]}>
      <View style={[styles.icon, { backgroundColor: t.fg }]}>
        <Text style={styles.iconText}>{GLYPH[severity]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: t.fg }]}>{title}</Text>
        {message ? <Text style={[styles.message, { color: t.fg }]}>{message}</Text> : null}
        {actionLabel ? (
          <Pressable onPress={onAction} hitSlop={8} style={{ marginTop: spacing.sm }} accessibilityRole="button">
            <Text style={[styles.action, { color: t.fg }]}>{actionLabel} ›</Text>
          </Pressable>
        ) : null}
      </View>
      {onDismiss ? (
        <Pressable onPress={onDismiss} hitSlop={10} accessibilityLabel="Đóng cảnh báo">
          <Text style={{ color: t.fg, fontSize: 20 }}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: spacing.md, borderWidth: 1, borderRadius: radius.md, padding: spacing.lg },
  icon: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  iconText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  title: { fontSize: font.body, fontWeight: '800' },
  message: { fontSize: font.label, marginTop: 2, lineHeight: 20 },
  action: { fontSize: font.label, fontWeight: '800' },
});
