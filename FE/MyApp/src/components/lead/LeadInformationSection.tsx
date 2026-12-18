import { FormInput } from '../common/FormInput';
import { SelectField } from '../common/SelectField';
import { SectionHeading } from '../common/SectionHeading';
import { mockData } from '../../data/mockdata';
import { isApiLeadSource, type ApiCourse, type ApiCreateLeadRequest } from '../../types/api';

type Props = {
  values: ApiCreateLeadRequest;
  courses: ApiCourse[];
  courseError?: string;
  onChange: <K extends keyof ApiCreateLeadRequest>(field: K, value: ApiCreateLeadRequest[K]) => void;
};

const CHANNEL_OPTIONS = [
  { value: 'PHONE', label: 'Điện thoại' },
  { value: 'MESSENGER', label: 'Messenger' },
  { value: 'ZALO', label: 'Zalo' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'OTHER', label: 'Khác' },
];
const LEAD_SOURCE_OPTIONS = mockData.lead_sources
  .filter((item) => isApiLeadSource(item.code))
  .map((item) => ({ value: item.code, label: item.name }));

export function LeadInformationSection({ values, courses, courseError, onChange }: Props) {
  return (
    <>
      <SectionHeading title="Thông tin Lead" />
      <SelectField
        label="Khóa học quan tâm"
        required
        error={courseError}
        value={values.courseId ? String(values.courseId) : null}
        onChange={(value) => onChange('courseId', value ? Number(value) : 0)}
        placeholder="Chọn khóa học"
        options={courses.map((course) => ({ value: String(course.id), label: `${course.name} (${course.code})` }))}
      />
      <SelectField
        label="Nguồn Lead"
        value={values.leadSource ?? null}
        onChange={(value) => onChange('leadSource', value && isApiLeadSource(value) ? value : undefined)}
        placeholder="Chọn nguồn"
        options={LEAD_SOURCE_OPTIONS}
      />
      <FormInput
        label="Mã chiến dịch"
        value={values.campaignCode ?? ''}
        onChangeText={(value) => onChange('campaignCode', value)}
        placeholder="Nhập campaignCode (nếu có)"
      />
      <FormInput
        label="Trình độ hiện tại"
        value={values.currentLevel ?? ''}
        onChangeText={(value) => onChange('currentLevel', value)}
      />
      <FormInput
        label="Mục tiêu nghề nghiệp"
        value={values.careerGoal ?? ''}
        onChangeText={(value) => onChange('careerGoal', value)}
      />
      <FormInput
        label="Khó khăn / nhu cầu"
        value={values.painPoint ?? ''}
        onChangeText={(value) => onChange('painPoint', value)}
        multiline
      />
      <FormInput
        label="Thời gian dự kiến bắt đầu"
        value={values.startTimeline ?? ''}
        onChangeText={(value) => onChange('startTimeline', value)}
        placeholder="Ví dụ: Trong tháng này"
      />
      <SelectField
        label="Kênh liên hệ mong muốn"
        value={values.preferredChannel ?? null}
        onChange={(value) => onChange('preferredChannel', value ?? undefined)}
        placeholder="Chọn kênh liên hệ"
        options={CHANNEL_OPTIONS}
      />
      <FormInput
        label="Manychat ID"
        value={values.manychatId ?? ''}
        onChangeText={(value) => onChange('manychatId', value)}
      />
      <FormInput
        label="Messenger ID"
        value={values.messengerId ?? ''}
        onChangeText={(value) => onChange('messengerId', value)}
      />
      <FormInput
        label="Zalo UID"
        value={values.zaloUid ?? ''}
        onChangeText={(value) => onChange('zaloUid', value)}
      />
    </>
  );
}
