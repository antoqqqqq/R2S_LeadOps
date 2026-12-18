import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export function NotificationFooter() {
  return (
    <View style={styles.footer}>
      <Text style={styles.icon}>ⓘ</Text>
      <Text style={styles.text}>Mỗi thông báo được liên kết với Lead hoặc hoạt động tương ứng trong R2S Academy.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
  icon: { color: colors.primary, fontSize: font.body },
  text: { flex: 1, color: colors.inkSoft, fontSize: font.small, lineHeight: 19 },
});
