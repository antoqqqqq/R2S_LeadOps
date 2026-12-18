import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActivityContentCard } from '../../components/activity/ActivityContentCard';
import { ActivityInfoCard } from '../../components/activity/ActivityInfoCard';
import { ActivitySuccessBanner } from '../../components/activity/ActivitySuccessBanner';
import { AddActivityButton } from '../../components/activity/AddActivityButton';
import { RelatedAppointmentCard } from '../../components/activity/RelatedAppointmentCard';
import { NextActionCard } from '../../components/activity/NextActionCard';
import { RelatedLeadButton } from '../../components/activity/RelatedLeadButton';
import { StackHeader } from '../../components/layout/StackHeader';
import { FeedbackBanner } from '../../components/common/Feedback';
import { getActivityById, refreshActivities } from '../../services/activityService';
import { getLeadById } from '../../services/leadService';
import { getAppointmentById } from '../../services/appointmentService';
import { colors, font, spacing } from '../../theme';

export default function ActivityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [activity, setActivity] = useState(() => getActivityById(id));
  const [appointment, setAppointment] = useState<Awaited<ReturnType<typeof getAppointmentById>>>();
  const [relatedAppointmentError, setRelatedAppointmentError] = useState<string | null>(null);
  const [activityError, setActivityError] = useState<string | null>(null);
  const relatedLead = activity?.leadId ? getLeadById(activity.leadId) : undefined;

  useEffect(() => {
    if (!activity?.leadId) return;
    let active = true;
    refreshActivities(activity.leadId).then(() => {
      if (!active) return;
      const refreshed = getActivityById(id);
      setActivity(refreshed);
      if (refreshed?.appointmentId) {
        getAppointmentById(refreshed.appointmentId).then((value) => {
          if (active) {
            setAppointment(value);
            setRelatedAppointmentError(null);
          }
        }).catch((error) => {
          if (active) {
            setAppointment(undefined);
            setRelatedAppointmentError(error instanceof Error ? error.message : 'Không thể tải lịch hẹn liên quan.');
          }
        });
      }
    }).catch((error) => {
      if (active) setActivityError(error instanceof Error ? error.message : 'Không thể tải hoạt động.');
    });
    return () => {
      active = false;
    };
  }, [activity?.leadId, id]);

  return (
    <View style={styles.screen}>
      <StackHeader
        title="Chi tiết hoạt động"
        subtitle={activity?.title}
        onBack={() => router.back()}
      />
      {activity ? (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {activityError ? <FeedbackBanner type="error" message={activityError} /> : null}
          {relatedAppointmentError ? <FeedbackBanner type="error" message={relatedAppointmentError} /> : null}
          {activity.completed ? <ActivitySuccessBanner hasNextAction={Boolean(activity.nextAction)} /> : null}
          <ActivityInfoCard activity={activity} />
          <ActivityContentCard activity={activity} />
          {appointment ? (
            <RelatedAppointmentCard
              title={appointment.title}
              appointmentAt={appointment.appointmentAt}
              channel={appointment.channel}
              status={appointment.status}
              onPress={() => router.push(`/appointment/${appointment.id}`)}
            />
          ) : null}
          <NextActionCard action={activity.nextAction} />
          {relatedLead ? (
            <RelatedLeadButton
              leadName={relatedLead.name}
              onPress={() => router.push({ pathname: '/lead/[id]', params: { id: relatedLead.id } })}
            />
          ) : null}
          <AddActivityButton onPress={() => router.push('/activity/create')} />
        </ScrollView>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Không tìm thấy hoạt động</Text>
          <Text style={styles.notFoundText}>Hoạt động này có thể đã bị xóa hoặc không còn khả dụng.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  notFoundTitle: { color: colors.ink, fontSize: font.title, fontWeight: '700' },
  notFoundText: { color: colors.inkSoft, fontSize: font.body, textAlign: 'center', lineHeight: 22 },
});
