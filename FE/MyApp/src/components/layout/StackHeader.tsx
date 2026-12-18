import React from 'react';
import { Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '../../theme';

export type HeaderAction = {
  key: string;
  glyph: string; // thay bằng icon thật nếu muốn
  label: string; // đọc cho trình đọc màn hình
  onPress: () => void;
  badgeCount?: number;
};

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  left?: React.ReactNode; // vd. <Avatar /> ở màn hình chính
  actions?: HeaderAction[]; // thông báo, tìm kiếm, menu…
  safeTop?: boolean; // chừa chỗ cho tai thỏ / status bar (mặc định bật)
};

const TOP_INSET = Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight ?? 24);

export function StackHeader({ title, subtitle, onBack, left, actions, safeTop = true }: Props) {
  return (
    <View style={[styles.root, safeTop && { paddingTop: TOP_INSET }]}>
      <View style={styles.row}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Quay lại" style={styles.iconBtn}>
            <Text style={styles.back}>‹</Text>
          </Pressable>
        ) : left ? (
          <View style={{ marginRight: spacing.md }}>{left}</View>
        ) : null}

        <View style={styles.titles}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>

        <View style={styles.actions}>
          {actions?.map((a) => (
            <Pressable key={a.key} onPress={a.onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={a.label} style={styles.iconBtn}>
              <Text style={styles.glyph}>{a.glyph}</Text>
              {a.badgeCount ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{a.badgeCount > 9 ? '9+' : a.badgeCount}</Text>
                </View>
              ) : null}
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.line },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg },
  titles: { flex: 1 },
  title: { fontSize: font.title, fontWeight: '800', color: colors.ink },
  subtitle: { fontSize: font.small, color: colors.inkSoft, marginTop: 1 },
  actions: { flexDirection: 'row', gap: spacing.xs },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  back: { fontSize: 32, lineHeight: 34, color: colors.ink, marginTop: -3 },
  glyph: { fontSize: 20, color: colors.ink },
  badge: {
    position: 'absolute', top: 2, right: 0, minWidth: 18, height: 18, borderRadius: 9,
    backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
});
