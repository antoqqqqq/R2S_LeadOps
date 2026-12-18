import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { FeedbackBanner } from '../../components/common/Feedback';
import { StackHeader } from '../../components/layout/StackHeader';
import { NextActionIndicator } from '../../components/lead/NextActionIndicator';
import { StageBadge } from '../../components/lead/StageBadge';
import { maskPhoneNumber } from '../../components/lead/phoneUtils';
import { useDemoAccount } from '../../hooks/useDemoAccount';
import { getLeadById, getLeadScoreEvents, refreshLead } from '../../services/leadService';
import { getAppointmentsByLead } from '../../services/appointmentService';
import { colors, font, radius, spacing } from '../../theme';

export default function LeadDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const account = useDemoAccount();
  const [lead, setLead] = useState(() => getLeadById(id));
  const [appointments, setAppointments] = useState<Awaited<ReturnType<typeof getAppointmentsByLead>>>([]);
  const [scoreEvents, setScoreEvents] = useState<Awaited<ReturnType<typeof getLeadScoreEvents>>>([]);
  const [loadError, setLoadError] = useState('');
  const [relatedError, setRelatedError] = useState('');

  useEffect(() => {
    if (!id) return;
    refreshLead(id).then(setLead).catch((error) => {
      setLoadError(error instanceof Error ? error.message : 'Không thể tải thông tin Lead.');
    });
    getAppointmentsByLead(id).then(setAppointments).catch((error) => {
      setRelatedError(error instanceof Error ? error.message : 'Không thể tải lịch hẹn của Lead.');
    });
    getLeadScoreEvents(id).then(setScoreEvents).catch((error) => {
      setRelatedError(error instanceof Error ? error.message : 'Không thể tải lịch sử điểm Lead.');
    });
  }, [id]);

  return (
    <View style={styles.screen}>
      <StackHeader
        title={lead?.name ?? 'Chi tiết Lead'}
        onBack={() => router.back()}
        actions={lead ? [{
          key: 'edit',
          glyph: '✎',
          label: 'Chỉnh sửa và phân công Lead',
          onPress: () => router.push(`/lead/${id}/edit` as Href),
        }] : undefined}
      />
      {lead ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {loadError ? <FeedbackBanner type="error" message={loadError} /> : null}
          {relatedError ? <FeedbackBanner type="error" message={relatedError} /> : null}
          <View style={styles.card}>
            <View style={styles.heading}>
              <Text style={styles.name}>{lead.name}</Text>
              <StageBadge stage={lead.stage} label={lead.stage.toUpperCase()} />
            </View>
            {lead.company ? <Text style={styles.value}>{lead.company}</Text> : null}
            {lead.phone ? (
              <Text style={styles.value}>
                {account.role === 'Staff' ? maskPhoneNumber(lead.phone) : lead.phone}
              </Text>
            ) : null}
            {lead.email ? <Text style={styles.value}>{lead.email}</Text> : null}
            <Text style={styles.score}>{lead.score} điểm</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Thông tin quản lý</Text>
            {lead.source ? <Text style={styles.value}>Nguồn: {lead.source}</Text> : null}
            {lead.ownerName ? <Text style={styles.value}>Phụ trách: {lead.ownerName}</Text> : null}
            {lead.createdAt ? <Text style={styles.value}>Ngày tạo: {lead.createdAt.toLocaleDateString('vi-VN')}</Text> : null}
            {lead.currentLevel ? <Text style={styles.value}>Trình độ: {lead.currentLevel}</Text> : null}
            {lead.careerGoal ? <Text style={styles.value}>Mục tiêu: {lead.careerGoal}</Text> : null}
            {lead.painPoint ? <Text style={styles.value}>Nhu cầu: {lead.painPoint}</Text> : null}
            {lead.doNotContact ? <Text style={styles.value}>Đã bật chế độ không liên hệ</Text> : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Chăm sóc</Text>
            <Text style={styles.value}>
              Hoạt động cuối: {lead.lastActivityAt?.toLocaleString('vi-VN') ?? 'Chưa có hoạt động'}
            </Text>
            {lead.nextTask ? (
              <>
                <Text style={styles.value}>{lead.nextTask.title}</Text>
                <NextActionIndicator date={lead.nextTask.dueAt} />
              </>
            ) : <Text style={styles.value}>Chưa có lịch tiếp theo</Text>}
            <AppButton
              title="Tạo lịch hẹn"
              variant="secondary"
              onPress={() => router.push(`/appointment/create?leadId=${encodeURIComponent(lead.id)}` as Href)}
              fullWidth
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Lịch hẹn của Lead ({appointments.length})</Text>
            {appointments.length ? appointments
              .slice()
              .sort((a, b) => new Date(a.appointmentAt).getTime() - new Date(b.appointmentAt).getTime())
              .map((appointment) => (
                <View key={appointment.id} style={styles.appointment}>
                  <Text style={styles.appointmentTitle}>{appointment.title}</Text>
                  <Text style={styles.value}>
                    {new Date(appointment.appointmentAt).toLocaleString('vi-VN')} · {appointment.status}
                  </Text>
                  <AppButton
                    title="Xem chi tiết"
                    variant="secondary"
                    onPress={() => router.push(`/appointment/${appointment.id}` as Href)}
                    fullWidth
                  />
                </View>
              )) : <Text style={styles.value}>Lead chưa có lịch hẹn.</Text>}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Lịch sử chấm điểm ({scoreEvents.length})</Text>
            {scoreEvents.map((event) => (
              <View key={event.id} style={styles.appointment}>
                <Text style={styles.appointmentTitle}>{event.description}</Text>
                <Text style={styles.value}>
                  {event.scoreChange > 0 ? '+' : ''}{event.scoreChange} điểm · Tổng {event.scoreAfter} · {new Date(event.createdAt).toLocaleString('vi-VN')}
                </Text>
              </View>
            ))}
            {!scoreEvents.length ? <Text style={styles.value}>Chưa có sự kiện chấm điểm.</Text> : null}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Không tìm thấy Lead</Text>
          <Text style={styles.value}>Lead này có thể đã bị xóa hoặc không còn khả dụng.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md },
  card: { padding: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md, gap: spacing.sm },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  name: { flex: 1, color: colors.ink, fontSize: font.title, fontWeight: '800' },
  sectionTitle: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  value: { color: colors.inkSoft, fontSize: font.body },
  score: { color: colors.primary, fontSize: font.body, fontWeight: '800', marginTop: spacing.sm },
  appointment: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  appointmentTitle: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl, gap: spacing.sm },
  notFoundTitle: { color: colors.ink, fontSize: font.title, fontWeight: '700' },
});
