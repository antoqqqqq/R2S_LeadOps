import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useToast } from '../../components/common/Feedback';
import { useEffect, useState } from 'react';
import { StackHeader } from '../../components/layout/StackHeader';
import { AppointmentForm } from './AppointmentForm';
import { createAppointment, getAppointmentById, updateAppointment } from '../../services/appointmentService';
import { getDemoAccount } from '../../services/demoRoleService';
import { getLeadById, getLeads } from '../../services/leadService';
import { colors, font, spacing } from '../../theme';
import type { Lead } from '../../types/lead';

export default function AppointmentEditorScreen() {
  const router = useRouter();
  const { show } = useToast();
  const { id, leadId } = useLocalSearchParams<{ id?: string; leadId?: string }>();
  const [existing, setExisting] = useState<Awaited<ReturnType<typeof getAppointmentById>>>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    if (id) {
      getAppointmentById(id).then(setExisting).catch(() => setExisting(undefined));
    }
  }, [id]);
  const leads = getLeads();
  const appointmentLead = existing ? getLeadById(existing.leadId) : undefined;

  const submit = async (lead: Lead, values: Parameters<typeof createAppointment>[2]) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (existing) {
        await updateAppointment(existing.id, values);
        show({ type: 'success', message: 'Lịch hẹn đã được cập nhật.' });
        router.replace(`/appointment/${existing.id}` as Href);
      } else {
        const appointment = await createAppointment(lead, getDemoAccount().fullName, values);
        show({ type: 'success', message: 'Lịch hẹn đã được lưu vào database.' });
        router.replace(`/appointment/${appointment.id}` as Href);
      }
    } catch (error) {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể lưu lịch hẹn.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StackHeader title={existing ? 'Sửa lịch hẹn' : 'Tạo lịch hẹn'} onBack={() => router.back()} />
      {existing ? appointmentLead ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.notice}>Lịch hẹn sẽ được lưu trực tiếp lên backend.</Text>
          <AppointmentForm
            key={existing?.id ?? leadId ?? 'new'}
            loading={isSubmitting}
            leads={leads}
            initialLeadId={appointmentLead.id}
            initialValues={existing}
            onSubmit={submit}
            onCancel={() => router.back()}
          />
        </ScrollView>
      ) : (
        <View style={styles.empty}><Text style={styles.emptyText}>Không tìm thấy Lead liên quan.</Text></View>
      ) : !id ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.notice}>Lịch hẹn sẽ được lưu trực tiếp lên backend.</Text>
          <AppointmentForm
            key={leadId ?? 'new'}
            loading={isSubmitting}
            leads={leads}
            initialLeadId={leadId}
            onSubmit={submit}
            onCancel={() => router.back()}
          />
        </ScrollView>
      ) : (
        <View style={styles.empty}><Text style={styles.emptyText}>Không tìm thấy lịch hẹn.</Text></View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  notice: { color: colors.primary, backgroundColor: colors.primaryTint, padding: spacing.md, borderRadius: 12, fontSize: font.small },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: colors.inkSoft },
});
