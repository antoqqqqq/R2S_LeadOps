import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  notificationsEnabled: boolean;
  language: string;
  timezone: string;
  onNotificationsChange: (enabled: boolean) => void;
  onLanguagePress: () => void;
  onTimezonePress: () => void;
};

export function PersonalSettingsCard({
  notificationsEnabled,
  language,
  timezone,
  onNotificationsChange,
  onLanguagePress,
  onTimezonePress,
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Cài đặt cá nhân</Text>
      <View style={styles.row}>
        <View style={styles.icon}><Text style={styles.iconText}>◉</Text></View>
        <View style={styles.copy}>
          <Text style={styles.title}>Thông báo</Text>
          <Text style={styles.subtitle}>Tùy chỉnh nhắc lịch và thông báo</Text>
        </View>
        <Switch
          value={notificationsEnabled}
          onValueChange={onNotificationsChange}
          accessibilityLabel="Bật thông báo và nhắc lịch"
          trackColor={{ false: colors.line, true: colors.primarySoft }}
          thumbColor={notificationsEnabled ? colors.primary : colors.surface}
        />
      </View>
      <Pressable onPress={onLanguagePress} accessibilityRole="button" style={styles.row}>
        <View style={styles.icon}><Text style={styles.iconText}>文</Text></View>
        <View style={styles.copy}>
          <Text style={styles.title}>Ngôn ngữ</Text>
          <Text style={styles.subtitle}>{language}</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
      <Pressable onPress={onTimezonePress} accessibilityRole="button" style={[styles.row, styles.lastRow]}>
        <View style={styles.icon}><Text style={styles.iconText}>◷</Text></View>
        <View style={styles.copy}>
          <Text style={styles.title}>Múi giờ</Text>
          <Text style={styles.subtitle}>{timezone}</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  heading: { color: colors.ink, fontSize: font.body, fontWeight: '800', marginBottom: spacing.xs },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  lastRow: { borderBottomWidth: 0 },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: colors.canvas },
  iconText: { color: colors.inkSoft, fontSize: font.body },
  copy: { flex: 1, gap: 2 },
  title: { color: colors.ink, fontSize: font.body, fontWeight: '600' },
  subtitle: { color: colors.inkSoft, fontSize: font.small },
  chevron: { color: colors.inkSoft, fontSize: 24 },
});
