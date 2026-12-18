import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing, tones } from '../../theme';

type Props = { organization: string };

export function WorkScopeNotice({ organization }: Props) {
  return (
    <View style={styles.notice}>
      <Text style={styles.icon}>ⓘ</Text>
      <Text style={styles.message}>
        Bạn đang làm việc trong tổ chức {organization}. Quyền truy cập dữ liệu được quản lý bởi Admin hoặc Manager.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, padding: spacing.lg, borderRadius: radius.md, borderWidth: 1, borderColor: tones.info.border, backgroundColor: tones.info.bg },
  icon: { color: tones.info.fg, fontSize: font.body, fontWeight: '700' },
  message: { flex: 1, color: tones.info.fg, fontSize: font.small, lineHeight: 20 },
});
