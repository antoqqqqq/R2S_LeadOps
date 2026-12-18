import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import { API_ACTIVITY_RESULTS, type ApiActivityResult } from '../../types/api';

const LABELS: Record<ApiActivityResult, string> = {
  CONNECTED: 'Đã kết nối · +10',
  NO_ANSWER: 'Không nghe máy · −50',
  INTERESTED: 'Quan tâm · +20',
  NOT_INTERESTED: 'Chưa quan tâm · LOST',
  CALLBACK: 'Gọi lại sau · +15',
  SUCCESS: 'Thành công · SALE',
  FAILED: 'Thất bại · LOST',
  OTHER: 'Khác',
  RESPONDED: 'Khách phản hồi · +5',
  REQUEST_QUOTE: 'Yêu cầu báo giá/tư vấn · +20',
  CONSULTATION_ATTENDED: 'Tham gia tư vấn/demo · +20',
  QUOTE_SENT: 'Đã gửi báo giá · SALE',
  REGISTERED_PAID: 'Đã đăng ký/thanh toán · WON',
  REFUSED: 'Từ chối · LOST',
  INSUFFICIENT_BUDGET: 'Không đủ ngân sách · LOST',
  CHOSE_COMPETITOR: 'Chọn đối thủ · LOST',
  NOT_FIT: 'Không phù hợp · LOST',
  NO_RESPONSE_7D: 'Không phản hồi quá 7 ngày · −5',
  UNREACHABLE: 'Không liên hệ được · −50',
};

type Props = {
  value: ApiActivityResult;
  onChange: (value: ApiActivityResult) => void;
};

export function ActivityResultSelector({ value, onChange }: Props) {
  return (
    <View style={styles.root}>
      <Text style={styles.label}>Kết quả</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {API_ACTIVITY_RESULTS.map((result) => {
          const selected = result === value;
          return (
            <Pressable
              key={result}
              onPress={() => onChange(result)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[styles.chip, selected && styles.selected]}
            >
              <Text style={[styles.text, selected && styles.selectedText]}>{LABELS[result]}</Text>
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
  chips: { gap: spacing.sm, paddingBottom: spacing.xs },
  chip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, backgroundColor: colors.surface },
  selected: { borderColor: colors.primary, backgroundColor: colors.primary },
  text: { color: colors.ink, fontSize: font.small, fontWeight: '600' },
  selectedText: { color: colors.surface },
});
