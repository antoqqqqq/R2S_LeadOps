import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '../common/AppButton';
import { FeedbackBanner } from '../common/Feedback';
import { LeadInformationSection } from './LeadInformationSection';
import { PersonalInformationSection } from './PersonalInformationSection';
import { spacing } from '../../theme';
import type { CreateLeadInput } from '../../services/leadService';
import type { ApiCourse, ApiCreateLeadRequest } from '../../types/api';

type Props = {
  courses: ApiCourse[];
  onSubmit: (input: CreateLeadInput) => void;
  onCancel: () => void;
  loading?: boolean;
};

type FieldErrors = Partial<Record<'fullName' | 'phone' | 'email' | 'courseId', string>>;

export function ManualLeadForm({ courses, onSubmit, onCancel, loading = false }: Props) {
  const [values, setValues] = useState<ApiCreateLeadRequest>({ fullName: '', phone: '', courseId: 0 });
  const [errors, setErrors] = useState<FieldErrors>({});

  const updateValue = <K extends keyof ApiCreateLeadRequest>(field: K, value: ApiCreateLeadRequest[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (field === 'fullName' || field === 'phone' || field === 'email' || field === 'courseId') {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const changePersonalField = (field: keyof FieldErrors, value: string) => {
    if (field === 'fullName' || field === 'phone' || field === 'email') {
      updateValue(field, value);
    }
  };

  const submit = () => {
    const nextErrors: FieldErrors = {};
    if (!values.fullName.trim()) nextErrors.fullName = 'Vui lòng nhập họ và tên.';
    if (!values.phone.trim()) nextErrors.phone = 'Vui lòng nhập số điện thoại.';
    if (!values.courseId || !courses.some((course) => course.id === values.courseId)) {
      nextErrors.courseId = 'Vui lòng chọn khóa học đang hoạt động.';
    }
    if (values.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Email chưa đúng định dạng.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    onSubmit({
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      courseId: values.courseId,
      email: values.email?.trim() || undefined,
      manychatId: values.manychatId?.trim() || undefined,
      messengerId: values.messengerId?.trim() || undefined,
      zaloUid: values.zaloUid?.trim() || undefined,
      leadSource: values.leadSource,
      campaignCode: values.campaignCode?.trim() || undefined,
      currentLevel: values.currentLevel?.trim() || undefined,
      careerGoal: values.careerGoal?.trim() || undefined,
      painPoint: values.painPoint?.trim() || undefined,
      startTimeline: values.startTimeline?.trim() || undefined,
      preferredChannel: values.preferredChannel?.trim() || undefined,
    });
  };

  return (
    <View style={styles.form}>
      <FeedbackBanner message="Lead mới sẽ được lưu trực tiếp vào database." />
      <PersonalInformationSection
        fullName={values.fullName}
        phone={values.phone}
        email={values.email ?? ''}
        errors={errors}
        onChange={changePersonalField}
      />
      <LeadInformationSection
        values={values}
        courses={courses}
        courseError={errors.courseId}
        onChange={updateValue}
      />
      <View style={styles.footer}>
        <AppButton title="Hủy" variant="secondary" disabled={loading} style={styles.button} onPress={onCancel} />
        <AppButton title="Tạo Lead" loading={loading} disabled={loading} style={styles.button} onPress={submit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  footer: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  button: { flex: 1 },
});
