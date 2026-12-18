import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { useToast } from '../../components/common/Feedback';
import { FormInput } from '../../components/common/FormInput';
import { StackHeader } from '../../components/layout/StackHeader';
import { resetPassword } from '../../services/authService';
import { colors, font, spacing } from '../../theme';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { show } = useToast();
  const params = useLocalSearchParams<{ token?: string }>();
  const token = typeof params.token === 'string' ? params.token : '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!token) {
      Alert.alert('Liên kết không hợp lệ', 'Liên kết đặt lại mật khẩu không có token.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Mật khẩu chưa hợp lệ', 'Mật khẩu mới cần ít nhất 8 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Mật khẩu không khớp', 'Vui lòng nhập lại xác nhận mật khẩu.');
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      await resetPassword({ token, newPassword: password });
      show({ type: 'success', message: 'Mật khẩu đã được đặt lại. Hãy đăng nhập lại.' });
      router.replace('/');
    } catch (error) {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể đặt lại mật khẩu.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StackHeader title="Đặt lại mật khẩu" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.description}>Nhập mật khẩu mới để hoàn tất yêu cầu đặt lại.</Text>
        <FormInput label="Mật khẩu mới" required secureTextEntry value={password} onChangeText={setPassword} maxLength={128} />
        <FormInput label="Xác nhận mật khẩu" required secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} maxLength={128} />
        <AppButton
          title="Cập nhật mật khẩu"
          onPress={submit}
          loading={submitting}
          disabled={submitting || !token}
          fullWidth
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md },
  description: { color: colors.inkSoft, fontSize: font.small, lineHeight: 20 },
});
