import { useFocusEffect } from 'expo-router';
import { useRouter, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { StackHeader } from '../../components/layout/StackHeader';
import { getAppointments } from '../../services/appointmentService';
import { colors, font, radius, spacing } from '../../theme';

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: 'Đã lên lịch',
  CONFIRMED: 'Đã xác nhận',
  COMPLETED: 'Đã hoàn tất',
  CANCELLED: 'Đã hủy',
  NO_SHOW: 'Không tham dự',
};

export default function AppointmentsScreen() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Awaited<ReturnType<typeof getAppointments>>>([]);
  useFocusEffect(useCallback(() => {
    getAppointments().then(setAppointments).catch((error) => {
      setAppointments([]);
      Alert.alert('Không thể tải lịch hẹn', error instanceof Error ? error.message : 'Đã xảy ra lỗi.');
    });
  }, []));
  const sortedAppointments = [...appointments].sort(
    (a, b) => new Date(a.appointmentAt).getTime() - new Date(b.appointmentAt).getTime(),
  );

  return (
    <View style={styles.screen}>
      <StackHeader title="Lịch hẹn" subtitle="Lịch tư vấn với Lead" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.notice}>Dữ liệu lịch hẹn được tải từ backend.</Text>
        <AppButton title="+ Tạo lịch hẹn" onPress={() => router.push('/appointment/create' as Href)} fullWidth />
        {sortedAppointments.length ? sortedAppointments.map((appointment) => (
          <Pressable
            key={appointment.id}
            accessibilityRole="button"
            onPress={() => router.push(`/appointment/${appointment.id}` as Href)}
            style={styles.card}
          >
            <View style={styles.row}>
              <Text style={styles.title}>{appointment.title}</Text>
              <Text style={styles.badge}>{STATUS_LABELS[appointment.status]}</Text>
            </View>
            <Text style={styles.value}>{appointment.leadName} · {appointment.channel}</Text>
            <Text style={styles.value}>{new Date(appointment.appointmentAt).toLocaleString('vi-VN')} · {appointment.durationMinutes} phút</Text>
          </Pressable>
        )) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Chưa có lịch hẹn</Text>
            <Text style={styles.value}>Tạo lịch hẹn để theo dõi buổi tư vấn với Lead.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl },
  notice: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primaryTint, color: colors.primary, fontSize: font.small },
  card: { padding: spacing.md, gap: spacing.xs, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  title: { flex: 1, color: colors.ink, fontSize: font.body, fontWeight: '800' },
  badge: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  value: { color: colors.inkSoft, fontSize: font.small, lineHeight: 20 },
  empty: { alignItems: 'center', padding: spacing.xl, gap: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.md },
  emptyTitle: { color: colors.ink, fontSize: font.body, fontWeight: '800' },
});
