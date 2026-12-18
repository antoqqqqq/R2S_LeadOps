import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import { API_ACTIVITY_TYPES, type ApiActivityType } from '../../types/api';

const LABELS: Record<ApiActivityType, string> = {
  CALL: 'Cuộc gọi',
  MESSAGE: 'Tin nhắn',
  EMAIL: 'Email',
  ZALO: 'Zalo',
  MEETING: 'Cuộc họp',
  NOTE: 'Ghi chú',
  FOLLOW_UP: 'Theo dõi',
  CONSULTATION: 'Tư vấn',
};

type Props = {
  value: ApiActivityType;
  onChange: (value: ApiActivityType) => void;
};

export function ActivityTypeSelector({ value, onChange }: Props) {
  return (
    <View style={styles.root}>
      <Text style={styles.label}>Loại hoạt động <Text style={styles.required}>*</Text></Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {API_ACTIVITY_TYPES.map((activityType) => {
          const selected = activityType === value;
          return (
            <Pressable
              key={activityType}
              onPress={() => onChange(activityType)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[styles.chip, selected && styles.selected]}
            >
              <Text style={[styles.text, selected && styles.selectedText]}>{LABELS[activityType]}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { marginBottom: spacing.md },
  label: { color: colors.ink, fontSize: font.label, fontWeight: '700', marginBottom: spacing.sm },
  required: { color: colors.danger },
  chips: { gap: spacing.sm, paddingBottom: spacing.xs },
  chip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, backgroundColor: colors.surface },
  selected: { borderColor: colors.primary, backgroundColor: colors.primary },
  text: { color: colors.ink, fontSize: font.small, fontWeight: '600' },
  selectedText: { color: colors.surface },
});
