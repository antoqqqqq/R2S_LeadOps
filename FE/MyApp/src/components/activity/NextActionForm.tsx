import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import { DateTimeField } from '../common/DateTimeField';
import { FormInput } from '../common/FormInput';

export type NextActionValues = {
  enabled: boolean;
  at: Date;
  title: string;
};

type Props = {
  value: NextActionValues;
  onChange: (value: NextActionValues) => void;
  error?: string;
};

export function NextActionForm({ value, onChange, error }: Props) {
  const [enabled, setEnabled] = useState(false);

  const toggle = (nextEnabled: boolean) => {
    setEnabled(nextEnabled);
    onChange({
      ...value,
      enabled: nextEnabled,
    });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.copy}>
          <Text style={styles.title}>Lịch chăm sóc tiếp theo</Text>
          <Text style={styles.caption}>Tạo lời nhắc để tiếp tục chăm sóc Lead.</Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={toggle}
          accessibilityLabel="Bật lịch chăm sóc tiếp theo"
          trackColor={{ false: colors.line, true: colors.primarySoft }}
          thumbColor={enabled ? colors.primary : colors.surface}
        />
      </View>

      {enabled ? (
        <View style={styles.fields}>
          <DateTimeField
            label="Ngày và giờ"
            required
            mode="datetime"
            value={value.at}
            onChange={(at) => onChange({ ...value, enabled, at })}
            minimumDate={new Date()}
          />
          <FormInput
            label="Mô tả hành động"
            required
            multiline
            value={value.title}
            onChangeText={(title) => onChange({ ...value, enabled, title })}
            error={error}
            placeholder="Ví dụ: Gọi xác nhận lịch học và giải đáp học phí"
            maxLength={255}
          />
          <Text style={styles.timezone}>Thời gian hiển thị theo GMT+7</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, marginBottom: spacing.lg, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  copy: { flex: 1, gap: spacing.xs },
  title: { color: colors.ink, fontSize: font.body, fontWeight: '800' },
  caption: { color: colors.inkSoft, fontSize: font.small },
  fields: { marginTop: spacing.lg },
  timezone: { color: colors.inkSoft, fontSize: font.small, marginTop: -spacing.sm },
});
