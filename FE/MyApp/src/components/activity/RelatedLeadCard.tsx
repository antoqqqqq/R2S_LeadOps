import { StyleSheet, Text, View } from 'react-native';
import type { Lead } from '../../types/lead';
import { StageBadge } from '../lead/StageBadge';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  lead: Lead;
};

export function RelatedLeadCard({ lead }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{lead.name.slice(0, 1)}</Text></View>
        <View style={styles.copy}>
          <Text style={styles.name}>{lead.name}</Text>
          <Text style={styles.meta}>
            Lead{lead.company ? ` · ${lead.company}` : ''}{lead.source ? ` · ${lead.source}` : ''}
          </Text>
        </View>
        <StageBadge stage={lead.stage} label={lead.stage.toUpperCase()} size="sm" />
      </View>
      <View style={styles.divider} />
      <Text style={styles.owner}>Người ghi nhận: {lead.ownerName ?? 'Lan Anh'} · R2S Academy</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, marginBottom: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, gap: spacing.md },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21, backgroundColor: colors.primaryTint },
  avatarText: { color: colors.primary, fontSize: font.body, fontWeight: '800' },
  copy: { flex: 1, gap: spacing.xs },
  name: { color: colors.ink, fontSize: font.body, fontWeight: '800' },
  meta: { color: colors.inkSoft, fontSize: font.small, lineHeight: 18 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  owner: { color: colors.inkSoft, fontSize: font.small },
});
