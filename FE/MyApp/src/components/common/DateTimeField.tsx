import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import { AppButton } from './AppButton';
import { BottomSheet } from './BottomSheet';
import { FieldFrame } from './FieldFrame';

export type DateTimeMode = 'date' | 'time' | 'datetime';

const pad = (n: number) => String(n).padStart(2, '0');

export function formatDateTime(d: Date, mode: DateTimeMode) {
  const date = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return mode === 'date' ? date : mode === 'time' ? time : `${time} ${date}`;
}

type Props = {
  label?: string;
  required?: boolean;
  error?: string;
  placeholder?: string;
  mode?: DateTimeMode;
  value: Date | null;
  onChange: (d: Date) => void;
  minimumDate?: Date;
};

export function DateTimeField({ label, required, error, placeholder, mode = 'date', value, onChange, minimumDate }: Props) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'date' | 'time'>('date'); // chỉ dùng cho Android + datetime
  const [draft, setDraft] = useState<Date>(value ?? new Date());

  const hint = placeholder ?? (mode === 'time' ? 'Chọn giờ' : mode === 'date' ? 'Chọn ngày' : 'Chọn ngày giờ');

  const start = () => {
    setDraft(value ?? new Date());
    setStep(mode === 'time' ? 'time' : 'date');
    setOpen(true);
  };

  // Android: hộp thoại hệ thống, datetime = chọn ngày rồi chọn giờ
  const onAndroid = (e: DateTimePickerEvent, picked?: Date) => {
    if (e.type !== 'set' || !picked) {
      setOpen(false);
      return;
    }
    if (mode === 'datetime' && step === 'date') {
      setDraft(picked);
      setStep('time');
      return;
    }
    const result = new Date(mode === 'date' ? picked : draft);
    if (mode === 'time') result.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
    if (mode === 'datetime') result.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
    setOpen(false);
    onChange(result);
  };

  return (
    <FieldFrame label={label} required={required} error={error}>
      <Pressable
        accessibilityRole="button"
        onPress={start}
        style={[styles.box, !!error && { borderColor: colors.danger }]}
      >
        <Text style={[styles.value, !value && { color: colors.inkSoft }]}>
          {value ? formatDateTime(value, mode) : hint}
        </Text>
        <Text style={styles.icon}>{mode === 'time' ? '◷' : '▦'}</Text>
      </Pressable>

      {Platform.OS === 'android' && open ? (
        <DateTimePicker
          key={step}
          value={draft}
          mode={mode === 'datetime' ? step : mode}
          is24Hour
          minimumDate={step === 'date' ? minimumDate : undefined}
          onChange={onAndroid}
        />
      ) : null}

      {Platform.OS === 'ios' ? (
        <BottomSheet
          visible={open}
          onClose={() => setOpen(false)}
          title={label ?? hint}
          actions={
            <AppButton
              title="Xong"
              fullWidth
              onPress={() => {
                setOpen(false);
                onChange(draft);
              }}
            />
          }
        >
          <DateTimePicker
            value={draft}
            mode={mode}
            display="spinner"
            locale="vi-VN"
            minimumDate={minimumDate}
            onChange={(_, d) => d && setDraft(d)}
          />
        </BottomSheet>
      ) : null}
    </FieldFrame>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  value: { flex: 1, fontSize: font.body, color: colors.ink },
  icon: { color: colors.inkSoft, fontSize: 16, marginLeft: spacing.sm },
});
