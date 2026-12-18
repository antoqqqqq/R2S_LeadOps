import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import { StageBadge } from '../lead/StageBadge';
import { activityMeta } from '../lead/ActivityTimeline';
import type { ActivityRecord } from '../../types/activity';

type Props = { activity: ActivityRecord };

export function ActivityInfoCard({ activity }: Props) {
  const type = activityMeta(activity.type);
  const at = activity.recordedAt ?? activity.at;
  const dateTime = new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(at);

  return (
    <View style={styles.card}>
      <View style={styles.typeRow}>
        <View style={styles.typeIcon}><Text style={styles.glyph}>{type.glyph}</Text></View>
        <Text style={styles.type}>{type.label}</Text>
      </View>
      <Text style={styles.title}>{activity.title}</Text>

      <View style={styles.divider} />

      <Text style={styles.contact}>{activity.contactName}</Text>
      <View style={styles.tags}>
        <Text style={styles.meta}>{activity.contactType}</Text>
        {activity.stage ? <StageBadge stage={activity.stage} label={activity.stage.toUpperCase()} size="sm" /> : null}
        {activity.campaign ? <Text style={styles.campaign}>{activity.campaign}</Text> : null}
      </View>

      <View style={styles.divider} />

      <Text style={styles.person}>{activity.ownerName}</Text>
      <Text style={styles.meta}>Người thực hiện · {activity.ownerRole}</Text>

      <View style={styles.timeRow}>
        <Text style={styles.clock}>◷</Text>
        <View>
          <Text style={styles.date}>{dateTime}</Text>
          <Text style={styles.meta}>Thời gian hoạt động · GMT+7</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, gap: spacing.sm },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  typeIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: colors.primaryTint },
  glyph: { color: colors.primary, fontSize: font.body, fontWeight: '700' },
  type: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  title: { color: colors.ink, fontSize: font.title, fontWeight: '800', lineHeight: 25 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginVertical: spacing.xs },
  contact: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  meta: { color: colors.inkSoft, fontSize: font.small },
  campaign: { color: colors.inkSoft, fontSize: font.small, paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: colors.canvas },
  person: { color: colors.ink, fontSize: font.body, fontWeight: '600' },
  timeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginTop: spacing.xs },
  clock: { color: colors.primary, fontSize: 20 },
  date: { color: colors.ink, fontSize: font.body, fontWeight: '600' },
});
