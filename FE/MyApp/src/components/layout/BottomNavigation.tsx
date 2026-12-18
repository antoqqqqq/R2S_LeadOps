import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../theme';

export type NavTab = { key: string; label: string; glyph: string; badgeCount?: number };

export const DEFAULT_TABS: NavTab[] = [
  { key: 'dashboard', label: 'Tổng quan', glyph: '⌂' },
  { key: 'leads', label: 'Lead của tôi', glyph: '☰' },
  { key: 'activities', label: 'Hoạt động', glyph: '✓' },
  { key: 'notifications', label: 'Thông báo', glyph: '◉' },
  { key: 'profile', label: 'Cá nhân', glyph: '☺' },
];

export const MANAGER_TABS: NavTab[] = [
  { key: 'dashboard', label: 'Tổng quan', glyph: '⌂' },
  { key: 'leads', label: 'Tất cả Lead', glyph: '☰' },
  { key: 'assignment', label: 'Phân công', glyph: '↗' },
  { key: 'notifications', label: 'Thông báo', glyph: '◉' },
  { key: 'profile', label: 'Cá nhân', glyph: '☺' },
];

export const ADMIN_TABS: NavTab[] = [
  { key: 'dashboard', label: 'Tổng quan', glyph: '⌂' },
  { key: 'leads', label: 'Leads', glyph: '☰' },
  { key: 'assignment', label: 'Phân công', glyph: '↗' },
  { key: 'modules', label: 'Mô-đun', glyph: '▦' },
  { key: 'notifications', label: 'Thông báo', glyph: '◉' },
  { key: 'profile', label: 'Cá nhân', glyph: '☺' },
];

type Props = {
  activeKey: string;
  onChange: (key: string) => void;
  tabs?: NavTab[];
};

/** Component "controlled": trạng thái tab do màn hình cha giữ (useState hoặc React Navigation). */
export function BottomNavigation({ activeKey, onChange, tabs = DEFAULT_TABS }: Props) {
  return (
    <View style={styles.root} accessibilityRole="tablist">
      {tabs.map((t) => {
        const on = t.key === activeKey;
        return (
          <Pressable
            key={t.key}
            onPress={() => onChange(t.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={styles.tab}
          >
            <View style={[styles.indicator, on && { backgroundColor: colors.primary }]} />
            <View>
              <Text style={[styles.glyph, { color: on ? colors.primary : colors.inkSoft }]}>{t.glyph}</Text>
              {t.badgeCount ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{t.badgeCount > 9 ? '9+' : t.badgeCount}</Text>
                </View>
              ) : null}
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.label, { color: on ? colors.primary : colors.inkSoft }, on && { fontWeight: '700' }]}
            >
              {t.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
  },
  tab: { flex: 1, alignItems: 'center', paddingBottom: spacing.sm, paddingHorizontal: 2 },
  indicator: { alignSelf: 'stretch', height: 3, marginHorizontal: spacing.md, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: 'transparent', marginBottom: 6 },
  glyph: { fontSize: 22, textAlign: 'center' },
  label: { fontSize: 11, fontWeight: '500', marginTop: 2 },
  badge: { position: 'absolute', top: -2, right: -10, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
});
