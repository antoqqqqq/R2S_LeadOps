import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { useToast } from '../../components/common/Feedback';
import { FormInput } from '../../components/common/FormInput';
import { registerAccount } from '../../services/authService';

export default function RegisterScreen() {
  const { show } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (fullName.trim().length < 2) {
      Alert.alert('Tên chưa hợp lệ', 'Họ tên cần ít nhất 2 ký tự.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Email chưa hợp lệ', 'Vui lòng kiểm tra lại địa chỉ email.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Mật khẩu chưa hợp lệ', 'Mật khẩu cần ít nhất 6 ký tự.');
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      await registerAccount({ fullName: fullName.trim(), email: email.trim(), password });
      show({ type: 'success', message: 'Tài khoản đã được tạo.' });
      router.replace('/(tabs)/dashboard');
    } catch (error) {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể tạo tài khoản.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ title: 'Đăng ký' }} />

      <View style={styles.container}>
        <Text style={styles.title}>Đăng ký tài khoản</Text>
        <Text style={styles.subtitle}>Tài khoản mới sẽ được tạo với vai trò nhân viên.</Text>
        <FormInput label="Họ và tên" required value={fullName} onChangeText={setFullName} maxLength={100} />
        <FormInput
          label="Email"
          required
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <FormInput label="Mật khẩu" required secureTextEntry value={password} onChangeText={setPassword} maxLength={128} />
        <AppButton title="Tạo tài khoản" onPress={submit} loading={submitting} disabled={submitting} fullWidth />

        <Pressable style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Quay lại đăng nhập</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#edf3ff',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#5b6475',
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#1d4ed8',
    fontSize: 15,
    fontWeight: '600',
  },
});
