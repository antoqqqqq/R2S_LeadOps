import { Stack, router, type Href } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FeedbackBanner, useToast } from '../../components/common/Feedback';
import { LoginFormCard } from './LoginFormCard';
import { login } from '../../services/authService';

export default function LoginScreen() {
  const { show } = useToast();
  const [email, setEmail] = useState('a@example.com');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const isFormValid = email.trim().length > 0 && password.trim().length > 0;

  const handleLogin = async () => {
    if (!isFormValid) {
      setLoginError('Vui lòng nhập email và mật khẩu để tiếp tục.');
      return;
    }

    setLoginError(null);
    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      show({ type: 'success', message: 'Đăng nhập thành công.' });
      router.replace('/(tabs)/dashboard');
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Không thể đăng nhập.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ title: 'Đăng nhập' }} />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoWrap}>
            <Text style={styles.logoText}>R2S</Text>
          </View>

          <Text style={styles.title}>Chào mừng trở lại</Text>
          <Text style={styles.subtitle}>Đăng nhập để tiếp tục vào hệ thống LeadOps</Text>

          {loginError ? <FeedbackBanner type="error" message={loginError} /> : null}

          <LoginFormCard
            email={email}
            password={password}
            rememberMe={rememberMe}
            isFormValid={isFormValid}
            isSubmitting={isSubmitting}
            onEmailChange={(value) => {
              setEmail(value);
              setLoginError(null);
            }}
            onPasswordChange={(value) => {
              setPassword(value);
              setLoginError(null);
            }}
            onRememberMeChange={() => setRememberMe((value) => !value)}
            onLogin={handleLogin}
            onForgotPassword={() => router.push('/account/password?mode=forgot' as Href)}
            onGoogleLogin={() => Alert.alert('Google', 'Đăng nhập với Google sẽ được tích hợp sau.')}
            onRegister={() => router.push('/register' as Href)}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#edf3ff' },
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
  },
  logoWrap: {
    alignSelf: 'center',
    width: 86,
    height: 86,
    borderRadius: 24,
    backgroundColor: '#1d4ed8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    shadowColor: '#1d4ed8',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  logoText: { color: '#fff', fontSize: 28, fontWeight: '700', letterSpacing: 1 },
  title: { fontSize: 30, fontWeight: '700', color: '#0f172a', textAlign: 'center' },
  subtitle: {
    marginTop: 8,
    fontSize: 15,
    color: '#5b6475',
    textAlign: 'center',
    lineHeight: 22,
  },
});
