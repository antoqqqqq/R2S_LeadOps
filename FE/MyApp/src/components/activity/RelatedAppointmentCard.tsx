import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../common/AppButton';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  title: string;
  appointmentAt: string;
  channel: string;
  status: string;
  onPress: () => void;
};

export function RelatedAppointmentCard({ title, appointmentAt, channel, status, onPress }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Lịch hẹn liên quan</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.detail}>{new Date(appointmentAt).toLocaleString('vi-VN')}</Text>
      <Text style={styles.detail}>{channel} · {status}</Text>
      <AppButton title="Xem chi tiết lịch hẹn" variant="secondary" onPress={onPress} fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  label: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  title: { color: colors.ink, fontSize: font.body, fontWeight: '800' },
  detail: { color: colors.inkSoft, fontSize: font.small, lineHeight: 20 },
});
