import { DateTimeField } from '../common/DateTimeField';

type Props = {
  value: Date;
  onChange: (value: Date) => void;
};

export function ActivityDateTimePicker({ value, onChange }: Props) {
  return (
    <DateTimeField
      label="Thời gian hoạt động"
      required
      mode="datetime"
      value={value}
      onChange={onChange}
    />
  );
}
