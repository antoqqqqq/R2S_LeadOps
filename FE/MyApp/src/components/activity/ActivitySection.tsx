import { StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '../../theme';
import type { ActivityRecord } from '../../types/activity';
import { ActivityCard } from './ActivityCard';

type Props = {
  title: string;
  activities: ActivityRecord[];
  onSaveResult: (id: string, result: string) => void;
  onPressActivity: (id: string) => void;
};

export function ActivitySection({ title, activities, onSaveResult, onPressActivity }: Props) {
  return (
    <View>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        <Text style={styles.count}>{activities.length}</Text>
      </View>
      {activities.length ? (
        activities.map((activity) => (
          <ActivityCard
            key={activity.id}
            activity={activity}
            onSaveResult={onSaveResult}
            onPress={() => onPressActivity(activity.id)}
          />
        ))
      ) : (
        <Text style={styles.empty}>Không có hoạt động nào trong mục này.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  title: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  count: { color: colors.inkSoft, fontSize: font.small, fontWeight: '600' },
  empty: { color: colors.inkSoft, fontSize: font.small, textAlign: 'center', paddingVertical: spacing.xl },
});
