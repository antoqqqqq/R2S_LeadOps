import { useState } from 'react';
import { Alert } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { FormInput } from '../../components/common/FormInput';
import { SelectField } from '../../components/common/SelectField';
import type { Lead } from '../../types/lead';
import type { ApiAppointmentChannel } from '../../types/api';
import type { AppointmentInput } from '../../services/appointmentService';

const CHANNELS: { value: ApiAppointmentChannel; label: string }[] = [
  { value: 'PHONE', label: 'Điện thoại' },
  { value: 'MESSENGER', label: 'Messenger' },
  { value: 'ZALO', label: 'Zalo' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'GOOGLE_MEET', label: 'Google Meet' },
  { value: 'OFFLINE', label: 'Gặp trực tiếp' },
  { value: 'OTHER', label: 'Khác' },
];

type Props = {
  leads: Lead[];
  initialLeadId?: string;
  initialValues?: Partial<AppointmentInput>;
  onSubmit: (lead: Lead, values: AppointmentInput) => void;
  onCancel: () => void;
  loading?: boolean;
};

function getDefaultAppointmentTime() {
  const date = new Date(Date.now() + 60 * 60 * 1000);
  date.setSeconds(0, 0);
  return date.toISOString();
}

export function AppointmentForm({ leads, initialLeadId, initialValues, onSubmit, onCancel, loading = false }: Props) {
  const [leadId, setLeadId] = useState(initialLeadId ?? '');
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [appointmentAt, setAppointmentAt] = useState(initialValues?.appointmentAt ?? getDefaultAppointmentTime());
  const [duration, setDuration] = useState(String(initialValues?.durationMinutes ?? 30));
  const [channel, setChannel] = useState<ApiAppointmentChannel | null>(initialValues?.channel ?? null);
  const [note, setNote] = useState(initialValues?.note ?? '');

  const submit = () => {
    const lead = leads.find((item) => item.id === leadId);
    if (!lead) {
      Alert.alert('Chưa chọn Lead', 'Vui lòng chọn Lead liên quan đến lịch hẹn.');
      return;
    }
    if (!channel) {
      Alert.alert('Chưa chọn kênh', 'Vui lòng chọn kênh thực hiện lịch hẹn.');
      return;
    }
    const date = new Date(appointmentAt);
    const durationMinutes = Number(duration);
    if (!title.trim()) {
      Alert.alert('Thiếu tiêu đề', 'Vui lòng nhập tiêu đề lịch hẹn.');
      return;
    }
    if (Number.isNaN(date.getTime())) {
      Alert.alert('Thời gian không hợp lệ', 'Nhập ngày giờ theo định dạng ISO 8601, ví dụ 2026-11-06T14:00:00+07:00.');
      return;
    }
    if (!Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 480) {
      Alert.alert('Thời lượng không hợp lệ', 'Thời lượng phải là số phút từ 5 đến 480.');
      return;
    }
    onSubmit(lead, {
      title: title.trim(),
      appointmentAt: date.toISOString(),
      durationMinutes,
      channel,
      note: note.trim() || undefined,
    });
  };

  return (
    <>
      <SelectField
        label="Lead liên quan"
        required
        value={leadId || null}
        onChange={(value) => setLeadId(value ?? '')}
        placeholder="Chọn Lead"
        options={leads.map((lead) => ({ value: lead.id, label: lead.name }))}
      />
      <FormInput label="Tiêu đề lịch hẹn" required value={title} onChangeText={setTitle} maxLength={255} placeholder="Ví dụ: Tư vấn khóa học" />
      <FormInput
        label="Ngày giờ (ISO 8601)"
        required
        value={appointmentAt}
        onChangeText={setAppointmentAt}
        placeholder="2026-11-06T14:00:00+07:00"
        autoCapitalize="none"
      />
      <FormInput
        label="Thời lượng (phút)"
        required
        value={duration}
        onChangeText={setDuration}
        keyboardType="number-pad"
      />
      <SelectField
        label="Kênh thực hiện"
        required
        value={channel}
        onChange={(value) => setChannel(CHANNELS.find((option) => option.value === value)?.value ?? null)}
        placeholder="Chọn kênh"
        options={CHANNELS}
      />
      <FormInput label="Ghi chú" value={note} onChangeText={setNote} multiline maxLength={2000} />
      <AppButton title="Lưu lịch hẹn" loading={loading} disabled={loading} onPress={submit} fullWidth />
      <AppButton title="Hủy" variant="secondary" disabled={loading} onPress={onCancel} fullWidth />
    </>
  );
}
