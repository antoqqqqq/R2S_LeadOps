import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = { onAutomaticPress: () => void; onManualPress: () => void };

function ResourceAction({ title, description, glyph, onPress }: { title: string; description: string; glyph: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.action}>
      <View style={styles.icon}><Text style={styles.glyph}>{glyph}</Text></View>
      <View style={styles.copy}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export function LeadResourceCard({ onAutomaticPress, onManualPress }: Props) {
  return (
    <View style={styles.card}>
      <ResourceAction
        title="Nhận lead tự động"
        description="Kết nối Website, Facebook và Zalo"
        glyph="⌁"
        onPress={onAutomaticPress}
      />
      <View style={styles.divider} />
      <ResourceAction
        title="Nhập lead thủ công"
        description="Thêm nguồn dữ liệu từ tệp hoặc biểu mẫu"
        glyph="＋"
        onPress={onManualPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  action: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 19, backgroundColor: colors.primaryTint },
  glyph: { color: colors.primary, fontSize: 20, fontWeight: '800' },
  copy: { flex: 1, gap: 2 },
  actionTitle: { color: colors.ink, fontSize: font.small, fontWeight: '700' },
  description: { color: colors.inkSoft, fontSize: 11 },
  chevron: { color: colors.inkSoft, fontSize: 22 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
});
