import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing, tones } from '../../theme';
import {
  getNotificationReferenceLabel,
} from '../../services/notificationService';
import type { Notification, NotificationType } from '../../types/notification';

const TYPE_META: Record<NotificationType, { glyph: string; tone: keyof typeof tones }> = {
  LEAD_ASSIGNED: { glyph: '♙', tone: 'primary' },
  LEAD_UPDATED: { glyph: '✎', tone: 'info' },
  LEAD_HOT: { glyph: '★', tone: 'error' },
  SYSTEM: { glyph: '⚙', tone: 'neutral' },
  APPOINTMENT_CREATED: { glyph: '＋', tone: 'primary' },
  APPOINTMENT_UPDATED: { glyph: '✎', tone: 'info' },
  APPOINTMENT_CANCELLED: { glyph: '×', tone: 'error' },
  APPOINTMENT_REMINDER: { glyph: '◷', tone: 'warning' },
  APPOINTMENT_COMPLETED: { glyph: '✓', tone: 'success' },
};

type Props = {
  notification: Notification;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export function NotificationItem({ notification, onPress, disabled = false, loading = false }: Props) {
  const meta = TYPE_META[notification.type];
  const tone = tones[meta.tone];
  const createdAt = new Date(notification.createdAt);
  const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(createdAt);
  const referenceLabel = getNotificationReferenceLabel(notification);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      accessibilityLabel={`${notification.title}, ${notification.isRead ? 'đã đọc' : 'chưa đọc'}, ${referenceLabel}`}
      style={({ pressed }) => [styles.card, !notification.isRead && styles.unread, pressed && styles.pressed]}
    >
      <View style={[styles.icon, { backgroundColor: tone.bg, borderColor: tone.border }]}>
        <Text style={[styles.glyph, { color: tone.fg }]}>{meta.glyph}</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.heading}>
          <Text style={styles.title} numberOfLines={2}>{notification.title}</Text>
          {!notification.isRead ? <View style={styles.unreadDot} /> : null}
        </View>
        <Text style={styles.meta}>{time} · {referenceLabel}</Text>
        <Text style={styles.message}>{notification.message}</Text>
        {!notification.isRead ? <Text style={styles.status}>Chưa đọc</Text> : null}
      </View>
      {loading ? <ActivityIndicator size="small" color={colors.primary} /> : <Text style={styles.chevron}>›</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, padding: spacing.lg, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface },
  unread: { borderColor: colors.primarySoft, backgroundColor: '#FAFAFF' },
  pressed: { opacity: 0.78 },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 20 },
  glyph: { fontSize: font.body, fontWeight: '800' },
  body: { flex: 1, gap: spacing.xs },
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: { flex: 1, color: colors.ink, fontSize: font.body, fontWeight: '700' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6, backgroundColor: colors.primary },
  meta: { color: colors.inkSoft, fontSize: font.small },
  message: { color: colors.ink, fontSize: font.small, lineHeight: 20 },
  status: { alignSelf: 'flex-start', color: tones.primary.fg, fontSize: 11, fontWeight: '700', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: tones.primary.bg },
  chevron: { color: colors.inkSoft, fontSize: 24, marginTop: 3 },
});
