import { useFocusEffect, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { FeedbackBanner, useToast } from '../../components/common/Feedback';
import { FormInput } from '../../components/common/FormInput';
import { SelectField } from '../../components/common/SelectField';
import { StackHeader } from '../../components/layout/StackHeader';
import {
  cancelAppointment,
  completeAppointment,
  getAppointmentById,
  getLeadScoreRules,
} from '../../services/appointmentService';
import { getActivitiesByAppointment } from '../../services/activityService';
import type { ActivityRecord } from '../../types/activity';
import { colors, font, radius, spacing } from '../../theme';
import type { ApiAppointmentChannel, ApiLeadScoreRule } from '../../types/api';

const CHANNEL_OPTIONS: { value: ApiAppointmentChannel; label: string }[] = [
  { value: 'PHONE', label: 'Điện thoại' },
  { value: 'MESSENGER', label: 'Messenger' },
  { value: 'ZALO', label: 'Zalo' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'GOOGLE_MEET', label: 'Google Meet' },
  { value: 'OFFLINE', label: 'Gặp trực tiếp' },
  { value: 'OTHER', label: 'Khác' },
];

export default function AppointmentDetailScreen() {
  const router = useRouter();
  const { show } = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [appointment, setAppointment] = useState<Awaited<ReturnType<typeof getAppointmentById>>>();
  const [rules, setRules] = useState<ApiLeadScoreRule[]>([]);
  const [ruleCode, setRuleCode] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [nextAppointmentEnabled, setNextAppointmentEnabled] = useState(false);
  const [nextTitle, setNextTitle] = useState('Lịch chăm sóc tiếp theo');
  const [nextAt, setNextAt] = useState(() => {
    const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
    date.setSeconds(0, 0);
    return date.toISOString();
  });
  const [nextDuration, setNextDuration] = useState('30');
  const [nextChannel, setNextChannel] = useState<ApiAppointmentChannel | null>(null);
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [activitiesError, setActivitiesError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const canChange = appointment?.status === 'SCHEDULED' || appointment?.status === 'CONFIRMED';

  useFocusEffect(useCallback(() => {
    let active = true;
    getAppointmentById(id).then((value) => {
      if (active) setAppointment(value);
    }).catch(() => {
      if (active) setAppointment(undefined);
    });
    getLeadScoreRules().then((value) => {
      if (active) setRules(value);
    }).catch(() => {
      if (active) setRules([]);
    });
    getActivitiesByAppointment(id).then((value) => {
      if (active) {
        setActivities(value);
        setActivitiesError(null);
      }
    }).catch((error) => {
      if (active) {
        setActivities([]);
        setActivitiesError(error instanceof Error ? error.message : 'Không thể tải hoạt động của lịch hẹn.');
      }
    });
    return () => {
      active = false;
    };
  }, [id]));

  const finish = () => {
    if (!appointment || !ruleCode) {
      Alert.alert('Chưa chọn kết quả', 'Chọn kết quả buổi hẹn trước khi hoàn tất.');
      return;
    }
    if (isSubmitting) return;
    let nextAppointment;
    if (nextAppointmentEnabled) {
      const date = new Date(nextAt);
      const duration = Number(nextDuration);
      if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
        Alert.alert('Thời gian không hợp lệ', 'Lịch chăm sóc tiếp theo phải ở tương lai.');
        return;
      }
      if (!Number.isInteger(duration) || duration < 5 || duration > 480) {
        Alert.alert('Thời lượng không hợp lệ', 'Thời lượng phải từ 5 đến 480 phút.');
        return;
      }
      if (!nextChannel) {
        Alert.alert('Chưa chọn kênh', 'Chọn kênh cho lịch chăm sóc tiếp theo.');
        return;
      }
      nextAppointment = {
        appointmentAt: date.toISOString(),
        title: nextTitle.trim() || 'Lịch chăm sóc tiếp theo',
        durationMinutes: duration,
        channel: nextChannel,
      };
    }
    setIsSubmitting(true);
    completeAppointment(id, ruleCode, note, nextAppointment).then(() => {
      show({ type: 'success', message: 'Lịch hẹn và Lead Score đã được cập nhật.' });
      router.replace('/appointments' as Href);
    }).catch((error) => {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể hoàn tất lịch hẹn.' });
    }).finally(() => {
      setIsSubmitting(false);
    });
  };

  const cancel = () => {
    if (!cancelReason.trim()) {
      Alert.alert('Thiếu lý do', 'Vui lòng nhập lý do hủy lịch.');
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);
    cancelAppointment(id, cancelReason).then(() => {
      show({ type: 'success', message: 'Lịch hẹn đã được hủy.' });
      router.replace('/appointments' as Href);
    }).catch((error) => {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể hủy lịch hẹn.' });
    }).finally(() => {
      setIsSubmitting(false);
    });
  };

  return (
    <View style={styles.screen}>
      <StackHeader title="Chi tiết lịch hẹn" onBack={() => router.back()} />
      {appointment ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.title}>{appointment.title}</Text>
            <Text style={styles.value}>Lead: {appointment.leadName}</Text>
            <Text style={styles.value}>Phụ trách: {appointment.ownerName}</Text>
            <Text style={styles.value}>Thời gian: {new Date(appointment.appointmentAt).toLocaleString('vi-VN')}</Text>
            <Text style={styles.value}>Thời lượng: {appointment.durationMinutes} phút</Text>
            <Text style={styles.value}>Kênh: {appointment.channel}</Text>
            <Text style={styles.value}>Trạng thái: {appointment.status}</Text>
            {appointment.note ? <Text style={styles.value}>Ghi chú: {appointment.note}</Text> : null}
            {appointment.cancelReason ? <Text style={styles.value}>Lý do hủy: {appointment.cancelReason}</Text> : null}
          </View>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Hoạt động của cuộc hẹn ({activities.length})</Text>
            {activitiesError ? <FeedbackBanner type="error" message={activitiesError} /> : null}
            {activities.length ? activities.map((activity) => (
              <Pressable
                key={activity.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/activity/[id]', params: { id: activity.id } } as unknown as Href)}
                style={styles.activityCard}
              >
                <Text style={styles.activityTitle}>{activity.title}</Text>
                <Text style={styles.value}>{activity.result ?? 'Chưa có kết quả'} · {activity.at.toLocaleString('vi-VN')}</Text>
                <Text style={styles.value}>{activity.note}</Text>
              </Pressable>
            )) : (
              <Text style={styles.value}>Chưa có hoạt động nào gắn với cuộc hẹn này.</Text>
            )}
          </View>
          <Text style={styles.notice}>Thao tác sẽ cập nhật dữ liệu trên backend.</Text>
          {canChange ? (
            <>
              <AppButton title="Chỉnh sửa lịch hẹn" variant="secondary" disabled={isSubmitting} onPress={() => router.push(`/appointment/${id}/edit` as Href)} fullWidth />
              <SelectField
                label="Kết quả buổi hẹn"
                required
                value={ruleCode}
                onChange={(value) => setRuleCode(value)}
                placeholder="Chọn kết quả"
                options={rules.map((rule) => ({
                  value: rule.ruleCode,
                  label: `${rule.description}${rule.scoreChange > 0 ? ` · +${rule.scoreChange}` : rule.scoreChange < 0 ? ` · ${rule.scoreChange}` : rule.fixedStage ? ` · ${rule.fixedStage}` : ''}`,
                }))}
              />
              <FormInput label="Ghi chú kết quả" value={note} onChangeText={setNote} multiline maxLength={2000} />
              <AppButton
                title={nextAppointmentEnabled ? 'Bỏ lịch chăm sóc tiếp theo' : 'Tạo lịch chăm sóc tiếp theo'}
                variant="secondary"
                disabled={isSubmitting}
                onPress={() => setNextAppointmentEnabled((enabled) => !enabled)}
                fullWidth
              />
              {nextAppointmentEnabled ? (
                <>
                  <FormInput
                    label="Tiêu đề lịch chăm sóc tiếp theo"
                    required
                    value={nextTitle}
                    onChangeText={setNextTitle}
                    maxLength={255}
                  />
                  <FormInput
                    label="Ngày giờ (ISO 8601)"
                    required
                    value={nextAt}
                    onChangeText={setNextAt}
                    placeholder="2026-11-21T14:00:00+07:00"
                    autoCapitalize="none"
                  />
                  <FormInput
                    label="Thời lượng (phút)"
                    required
                    value={nextDuration}
                    onChangeText={setNextDuration}
                    keyboardType="number-pad"
                  />
                  <SelectField
                    label="Kênh lịch tiếp theo"
                    required
                    value={nextChannel}
                    onChange={(value) => setNextChannel(CHANNEL_OPTIONS.find((option) => option.value === value)?.value ?? null)}
                    placeholder="Chọn kênh"
                    options={CHANNEL_OPTIONS}
                  />
                </>
              ) : null}
              <AppButton title="Hoàn tất lịch hẹn" loading={isSubmitting} disabled={isSubmitting} onPress={finish} fullWidth />
              <FormInput label="Lý do hủy lịch" required value={cancelReason} onChangeText={setCancelReason} multiline maxLength={1000} />
              <AppButton title="Hủy lịch hẹn" variant="danger" loading={isSubmitting} disabled={isSubmitting} onPress={cancel} fullWidth />
            </>
          ) : null}
          <AppButton
            title="Thêm Activity cho lịch hẹn"
            disabled={isSubmitting}
            onPress={() => router.push({
              pathname: '/activity/create',
              params: { leadId: appointment.leadId, appointmentId: appointment.id },
            } as unknown as Href)}
            fullWidth
          />
        </ScrollView>
      ) : (
        <View style={styles.empty}><Text style={styles.value}>Không tìm thấy lịch hẹn.</Text></View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl },
  card: { padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.md },
  title: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  sectionTitle: { color: colors.ink, fontSize: font.body, fontWeight: '800' },
  activityCard: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.canvas,
  },
  activityTitle: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  value: { color: colors.inkSoft, fontSize: font.small, lineHeight: 20 },
  notice: { color: colors.primary, backgroundColor: colors.primaryTint, padding: spacing.md, borderRadius: 12, fontSize: font.small },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
