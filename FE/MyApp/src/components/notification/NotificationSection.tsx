import { StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '../../theme';
import type { Notification } from '../../types/notification';
import { NotificationItem } from './NotificationItem';

type Props = {
  title: string;
  notifications: Notification[];
  onPressNotification: (notification: Notification) => void;
  pendingNotificationId: string | null;
};

export function NotificationSection({ title, notifications, onPressNotification, pendingNotificationId }: Props) {
  return (
    <View>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        <Text style={styles.count}>{notifications.length}</Text>
      </View>
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onPress={() => onPressNotification(notification)}
          disabled={pendingNotificationId !== null}
          loading={pendingNotificationId === notification.id}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  title: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  count: { color: colors.inkSoft, fontSize: font.small, fontWeight: '600' },
});
