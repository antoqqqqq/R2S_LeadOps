import { StyleSheet, Text, View } from 'react-native';
import { font, radius, spacing, tones } from '../../theme';

type Props = { hasNextAction: boolean };

export function ActivitySuccessBanner({ hasNextAction }: Props) {
  return (
    <View accessibilityRole="alert" style={styles.banner}>
      <Text style={styles.icon}>✓</Text>
      <View style={styles.copy}>
        <Text style={styles.title}>Hoạt động đã được ghi nhận</Text>
        <Text style={styles.message}>
          {hasNextAction
            ? 'Trạng thái hoàn thành và lịch chăm sóc tiếp theo đã được cập nhật.'
            : 'Trạng thái hoạt động đã được cập nhật.'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, padding: spacing.lg, borderRadius: radius.md, borderWidth: 1, borderColor: tones.success.border, backgroundColor: tones.success.bg },
  icon: { color: tones.success.fg, fontSize: font.title, fontWeight: '800' },
  copy: { flex: 1, gap: spacing.xs },
  title: { color: tones.success.fg, fontSize: font.body, fontWeight: '800' },
  message: { color: tones.success.fg, fontSize: font.small, lineHeight: 19 },
});
