import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import { Avatar } from '../common/Avatar';
import { NextActionIndicator } from './NextActionIndicator';
import { ScoreBar } from './Score';
import { StageBadge } from './StageBadge';
import { TagList } from './TagList';
import { formatWhen } from './dateUtils';
import { maskPhoneNumber } from './phoneUtils';
import type { Lead } from '../../types/lead';

type Props = {
  lead: Lead;
  onPress?: (lead: Lead) => void;
  rank?: number; // dùng cho "Top lead"
  selectMode?: boolean; // dùng khi chọn lead để phân công
  selected?: boolean;
  showOwner?: boolean; // dùng ở "Tất cả lead"
  stageLabel?: string;
  maskPhone?: boolean;
};

export function LeadCard({ lead, onPress, rank, selectMode, selected, showOwner, stageLabel, maskPhone = false }: Props) {
  const phone = lead.phone ? (maskPhone ? maskPhoneNumber(lead.phone) : lead.phone) : undefined;

  return (
    <Pressable
      accessibilityRole={selectMode ? 'checkbox' : 'button'}
      accessibilityState={selectMode ? { checked: !!selected } : undefined}
      onPress={() => onPress?.(lead)}
      style={({ pressed }) => [
        styles.card,
        selected && { borderColor: colors.primary, backgroundColor: colors.primaryTint },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.top}>
        {selectMode ? (
          <View style={[styles.check, selected && styles.checkOn]}>
            {selected ? <Text style={styles.tick}>✓</Text> : null}
          </View>
        ) : null}
        {rank ? <Text style={styles.rank}>{rank}</Text> : null}
        <Avatar name={lead.name} uri={lead.avatarUri} size={44} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>{lead.name}</Text>
          {lead.company ? <Text style={styles.company} numberOfLines={1}>{lead.company}</Text> : null}
        </View>
        <StageBadge stage={lead.stage} label={stageLabel} size="sm" />
      </View>

      {phone || lead.email ? (
        <Text style={styles.contact} numberOfLines={1}>
          {[phone, lead.email].filter(Boolean).join(' · ')}
        </Text>
      ) : null}

      <View style={{ marginTop: spacing.md }}>
        <ScoreBar value={lead.score} showValue />
      </View>

      {lead.source || (showOwner && lead.ownerName) ? (
        <Text style={styles.source} numberOfLines={1}>
          {[lead.source, showOwner && lead.ownerName ? lead.ownerName : null].filter(Boolean).join(' · ')}
        </Text>
      ) : null}

      {lead.lastActivityAt ? (
        <Text style={styles.activity}>Hoạt động cuối: {formatWhen(lead.lastActivityAt)}</Text>
      ) : null}

      {lead.nextTask ? (
        <View style={styles.nextTask}>
          <Text style={styles.taskTitle} numberOfLines={1}>{lead.nextTask.title}</Text>
          <NextActionIndicator date={lead.nextTask.dueAt} variant="text" />
        </View>
      ) : lead.nextActionAt ? (
        <View style={styles.meta}>
          <NextActionIndicator date={lead.nextActionAt} />
          {showOwner && lead.ownerName ? <Text style={styles.owner}>Phụ trách: {lead.ownerName}</Text> : null}
        </View>
      ) : null}

      {lead.tags?.length ? (
        <View style={{ marginTop: spacing.sm }}>
          <TagList tags={lead.tags} max={3} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { fontSize: font.body, fontWeight: '700', color: colors.ink },
  company: { fontSize: font.small, color: colors.inkSoft, marginTop: 1 },
  contact: { fontSize: font.small, color: colors.inkSoft, marginTop: spacing.sm },
  source: { fontSize: font.small, color: colors.inkSoft, marginTop: spacing.sm },
  activity: { fontSize: font.small, color: colors.inkSoft, marginTop: spacing.sm },
  nextTask: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs, marginTop: spacing.sm },
  taskTitle: { flexShrink: 1, fontSize: font.small, fontWeight: '600', color: colors.ink },
  rank: { width: 22, fontSize: font.title, fontWeight: '800', color: colors.secondary, textAlign: 'center' },
  check: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: colors.disabled, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: '#fff', fontSize: 13, fontWeight: '700' },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginTop: spacing.md },
  owner: { fontSize: font.small, color: colors.inkSoft },
});
