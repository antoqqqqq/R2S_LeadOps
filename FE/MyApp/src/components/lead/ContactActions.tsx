import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export type ContactKind = 'call' | 'sms' | 'email';

type Props = {
  phone?: string;
  email?: string;
  /** Gọi ngay trước khi mở app hệ thống, để màn hình mở ActivityForm ghi nhận. */
  onAction?: (kind: ContactKind) => void;
  onError?: (kind: ContactKind) => void;
};

export function ContactActions({ phone, email, onAction, onError }: Props) {
  const clean = phone?.replace(/\s/g, '');

  const run = async (kind: ContactKind, url: string) => {
    onAction?.(kind);
    try {
      await Linking.openURL(url);
    } catch {
      onError?.(kind);
    }
  };

  const items: { kind: ContactKind; glyph: string; label: string; url?: string }[] = [
    { kind: 'call', glyph: '☎', label: 'Gọi', url: clean ? `tel:${clean}` : undefined },
    { kind: 'sms', glyph: '✉', label: 'Nhắn tin', url: clean ? `sms:${clean}` : undefined },
    { kind: 'email', glyph: '@', label: 'Email', url: email ? `mailto:${email}` : undefined },
  ];

  return (
    <View style={styles.row}>
      {items.map((it) => {
        const off = !it.url;
        return (
          <Pressable
            key={it.kind}
            disabled={off}
            accessibilityRole="button"
            accessibilityLabel={it.label}
            onPress={() => run(it.kind, it.url!)}
            style={({ pressed }) => [styles.btn, pressed && { backgroundColor: colors.primarySoft }, off && styles.off]}
          >
            <Text style={[styles.glyph, off && { color: colors.disabled }]}>{it.glyph}</Text>
            <Text style={[styles.label, off && { color: colors.disabled }]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  btn: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    gap: 2,
  },
  off: { backgroundColor: colors.canvas },
  glyph: { fontSize: 20, color: colors.primary, fontWeight: '700' },
  label: { fontSize: font.small, color: colors.primary, fontWeight: '600' },
});
