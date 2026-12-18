import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { FeedbackBanner, useToast } from '../../components/common/Feedback';
import { RelatedLeadCard } from '../../components/activity/RelatedLeadCard';
import { ActivityForm } from '../../components/lead/ActivityForm';
import { StackHeader } from '../../components/layout/StackHeader';
import { SelectField } from '../../components/common/SelectField';
import type { ActivityFormValues } from '../../components/lead/ActivityForm';
import { createActivity, type ActivityRecord } from '../../services/activityService';
import { getLeads, refreshLeads } from '../../services/leadService';
import { getAppointmentById } from '../../services/appointmentService';
import { RelatedAppointmentCard } from '../../components/activity/RelatedAppointmentCard';
import { colors, font, spacing } from '../../theme';

export default function CreateActivityScreen() {
  const router = useRouter();
  const { show } = useToast();
  const { leadId: initialLeadId, appointmentId } = useLocalSearchParams<{ leadId?: string; appointmentId?: string }>();
  const [leads, setLeads] = useState(getLeads);
  const [leadId, setLeadId] = useState<string | null>(initialLeadId ?? null);
  const [appointment, setAppointment] = useState<Awaited<ReturnType<typeof getAppointmentById>>>();
  const [isLoadingAppointment, setIsLoadingAppointment] = useState(Boolean(appointmentId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectedLead = leads.find((lead) => lead.id === leadId);

  useEffect(() => {
    let active = true;
    refreshLeads().then(() => {
      if (active) setLeads(getLeads());
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Không thể tải danh sách Lead.');
    });
    if (appointmentId) {
      getAppointmentById(appointmentId).then((value) => {
        if (active) {
          setAppointment(value);
          setIsLoadingAppointment(false);
        }
      }).catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Không thể tải lịch hẹn liên quan.');
          setIsLoadingAppointment(false);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [appointmentId]);

  const submit = async (values: ActivityFormValues) => {
    const lead = leads.find((item) => item.id === leadId);
    if (!lead) {
      setError('Vui lòng chọn Lead liên quan trước khi lưu hoạt động.');
      return;
    }
    if (appointmentId && (!appointment || appointment.leadId !== lead.id)) {
      setError('Không thể xác nhận Lead liên quan tới lịch hẹn này.');
      return;
    }
    if (isSubmitting) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const activity: ActivityRecord = await createActivity(lead, {
        ...values,
        appointmentId: appointmentId ? Number(appointmentId) : undefined,
      });
      show({ type: 'success', message: 'Activity đã được lưu vào database.' });
      router.replace({ pathname: '/activity/[id]', params: { id: activity.id } });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể tạo hoạt động.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StackHeader title="Thêm hoạt động" subtitle="Ghi nhận chăm sóc Lead" onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <Text style={styles.heading}>Thông tin hoạt động</Text>
          <Text style={styles.caption}>
            {appointmentId
              ? 'Liên kết Activity với lịch hẹn để cập nhật Lead Score cho Lead.'
              : 'Chọn Lead và nhập kết quả chăm sóc.'}
          </Text>
        </View>
        {error ? <FeedbackBanner type="error" message={error} /> : null}
        {appointmentId ? (
          appointment ? (
            <RelatedAppointmentCard
              title={appointment.title}
              appointmentAt={appointment.appointmentAt}
              channel={appointment.channel}
              status={appointment.status}
              onPress={() => router.push(`/appointment/${appointment.id}`)}
            />
          ) : (
            <Text style={styles.caption}>
              {isLoadingAppointment ? 'Đang tải lịch hẹn liên quan…' : 'Không thể tải lịch hẹn liên quan.'}
            </Text>
          )
        ) : (
          <SelectField
            label="Lead liên quan"
            required
            value={leadId}
            onChange={(value) => {
              setLeadId(value);
              setError(null);
            }}
            placeholder="Chọn Lead"
            options={leads.map((lead) => ({ value: lead.id, label: lead.name }))}
          />
        )}
        {selectedLead ? <RelatedLeadCard lead={selectedLead} /> : null}
        <ActivityForm
          key={selectedLead?.id ?? 'no-lead'}
          loading={isSubmitting}
          onSubmit={submit}
          onCancel={() => router.back()}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  intro: { gap: spacing.xs, marginBottom: spacing.lg },
  heading: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  caption: { color: colors.inkSoft, fontSize: font.small },
});
