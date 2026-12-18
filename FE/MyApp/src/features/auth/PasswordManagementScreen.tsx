import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { useToast } from '../../components/common/Feedback';
import { FormInput } from '../../components/common/FormInput';
import { StackHeader } from '../../components/layout/StackHeader';
import { colors, font, radius, spacing } from '../../theme';
import { changePassword, forgotPassword } from '../../services/authService';

export default function PasswordManagementScreen() {
  const router = useRouter();
  const { show } = useToast();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const forgotMode = mode === 'forgot';
  const [email, setEmail] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    if (forgotMode) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        Alert.alert('Email chưa hợp lệ', 'Vui lòng kiểm tra lại địa chỉ email.');
        return;
      }
      if (isSubmitting) return;
      setIsSubmitting(true);
      try {
        await forgotPassword({ email: email.trim() });
        show({ type: 'success', message: 'Backend đã tiếp nhận yêu cầu đặt lại mật khẩu.' });
      } catch (error) {
        show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể gửi yêu cầu.' });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }
    if (!oldPassword) {
      Alert.alert('Thiếu mật khẩu hiện tại', 'Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('Mật khẩu chưa hợp lệ', 'Mật khẩu mới cần ít nhất 8 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Mật khẩu không khớp', 'Vui lòng nhập lại xác nhận mật khẩu.');
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await changePassword({ oldPassword, newPassword });
      show({ type: 'success', message: 'Mật khẩu đã được cập nhật.' });
      router.back();
    } catch (error) {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể đổi mật khẩu.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StackHeader
        title={forgotMode ? 'Quên mật khẩu' : 'Đổi mật khẩu'}
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.notice}>Yêu cầu sẽ được gửi trực tiếp tới dịch vụ tài khoản.</Text>
        {forgotMode ? (
          <>
            <Text style={styles.description}>Nhập email tài khoản để yêu cầu đặt lại mật khẩu.</Text>
            <FormInput
              label="Email"
              required
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="name@example.com"
            />
          </>
        ) : (
          <>
            <FormInput label="Mật khẩu hiện tại" required secureTextEntry value={oldPassword} onChangeText={setOldPassword} />
            <FormInput label="Mật khẩu mới" required secureTextEntry value={newPassword} onChangeText={setNewPassword} maxLength={128} />
            <Text style={styles.hint}>Mật khẩu mới cần ít nhất 8 ký tự.</Text>
            <FormInput label="Xác nhận mật khẩu mới" required secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} maxLength={128} />
          </>
        )}
        <AppButton
          title={forgotMode ? 'Gửi yêu cầu' : 'Cập nhật mật khẩu'}
          loading={isSubmitting}
          disabled={isSubmitting}
          onPress={submit}
          fullWidth
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md },
  notice: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primaryTint, color: colors.primary, fontSize: font.small, lineHeight: 18 },
  description: { color: colors.inkSoft, fontSize: font.small, lineHeight: 20 },
  hint: { color: colors.inkSoft, fontSize: 12, marginTop: -spacing.sm },
});
