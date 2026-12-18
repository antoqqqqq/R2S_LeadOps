import { FormInput } from '../common/FormInput';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
};

export function ActivityContentInput({ value, onChangeText, error }: Props) {
  return (
    <FormInput
      label="Nội dung"
      required
      multiline
      value={value}
      onChangeText={onChangeText}
      error={error}
      placeholder="Khách quan tâm nội dung nào, đã tư vấn gì và phản hồi ra sao?"
      maxLength={2000}
    />
  );
}
