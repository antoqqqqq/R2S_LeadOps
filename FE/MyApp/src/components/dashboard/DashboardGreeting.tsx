import { StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '../../theme';
import { Avatar } from '../common/Avatar';
import { formatDate } from '../lead/dateUtils';

type Props = {
  fullName: string;
  currentDate?: Date; // mặc định: hôm nay
  dataScope: string; // vd. "Dữ liệu minh họa · Leads được giao cho bạn"
  avatarUri?: string | null;
};

export function DashboardGreeting({ fullName, currentDate = new Date(), dataScope, avatarUri }: Props) {
  return (
    <View style={styles.row}>
      <Avatar name={fullName} uri={avatarUri} size={52} />
      <View style={{ flex: 1 }}>
        <Text style={styles.hello} numberOfLines={1}>Chào {fullName}</Text>
        <Text style={styles.date}>{formatDate(currentDate)}</Text>
        <Text style={styles.scope}>{dataScope}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  hello: { fontSize: 22, fontWeight: '800', color: colors.ink },
  date: { fontSize: font.label, fontWeight: '600', color: colors.ink, marginTop: 2 },
  scope: { fontSize: font.small, color: colors.inkSoft, marginTop: 2 },
});
