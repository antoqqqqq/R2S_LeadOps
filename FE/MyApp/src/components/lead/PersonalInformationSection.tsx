import { FormInput } from '../common/FormInput';
import { SectionHeading } from '../common/SectionHeading';

type Props = {
  fullName: string;
  phone: string;
  email: string;
  errors: Partial<Record<'fullName' | 'phone' | 'email', string>>;
  onChange: (field: 'fullName' | 'phone' | 'email', value: string) => void;
};

export function PersonalInformationSection({ fullName, phone, email, errors, onChange }: Props) {
  return (
    <>
      <SectionHeading title="Thông tin cá nhân" />
      <FormInput
        label="Họ và tên"
        required
        value={fullName}
        onChangeText={(value) => onChange('fullName', value)}
        error={errors.fullName}
        placeholder="Nhập họ và tên"
        autoCapitalize="words"
        maxLength={100}
      />
      <FormInput
        label="Số điện thoại"
        required
        value={phone}
        onChangeText={(value) => onChange('phone', value)}
        error={errors.phone}
        placeholder="Nhập số điện thoại"
        keyboardType="phone-pad"
        maxLength={20}
      />
      <FormInput
        label="Email"
        value={email}
        onChangeText={(value) => onChange('email', value)}
        error={errors.email}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={254}
      />
    </>
  );
}
