import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';

type Props = {
  email: string;
  password: string;
  rememberMe: boolean;
  isFormValid: boolean;
  isSubmitting: boolean;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  onRememberMeChange: () => void;
  onLogin: () => void;
  onForgotPassword: () => void;
  onGoogleLogin: () => void;
  onRegister: () => void;
};

export function LoginFormCard({
  email,
  password,
  rememberMe,
  isFormValid,
  isSubmitting,
  onEmailChange,
  onPasswordChange,
  onRememberMeChange,
  onLogin,
  onForgotPassword,
  onGoogleLogin,
  onRegister,
}: Props) {
  return (
    <View style={styles.formCard}>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          value={email}
          onChangeText={onEmailChange}
          placeholder="name@company.com"
          placeholderTextColor="#9aa4b2"
          style={styles.input}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Mật khẩu</Text>
        <TextInput
          value={password}
          onChangeText={onPasswordChange}
          placeholder="Nhập mật khẩu"
          placeholderTextColor="#9aa4b2"
          secureTextEntry
          style={styles.input}
        />
      </View>

      <View style={styles.rowBetween}>
        <Pressable
          accessibilityRole="checkbox"
          onPress={onRememberMeChange}
          style={styles.checkRow}
        >
          <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
            {rememberMe ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <Text style={styles.mutedText}>Ghi nhớ tôi</Text>
        </Pressable>

        <Pressable onPress={onForgotPassword}>
          <Text style={styles.linkText}>Quên mật khẩu?</Text>
        </Pressable>
      </View>

      <AppButton
        title="Đăng nhập"
        onPress={onLogin}
        disabled={!isFormValid}
        loading={isSubmitting}
        variant="primary"
        fullWidth
      />

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>hoặc</Text>
        <View style={styles.dividerLine} />
      </View>

      <Pressable
        onPress={onGoogleLogin}
        style={({ pressed }) => [
          styles.secondaryButton,
          pressed && styles.secondaryButtonPressed,
        ]}
      >
        <Text style={styles.secondaryButtonText}>Tiếp tục với Google</Text>
      </Pressable>

      <View style={styles.registerRow}>
        <Text style={styles.mutedText}>Chưa có tài khoản?</Text>
        <Pressable onPress={onRegister}>
          <Text style={styles.linkText}>Đăng ký</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  formCard: {
    marginTop: 28,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#1e293b',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  inputGroup: { marginBottom: 18 },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 8 },
  input: {
    backgroundColor: '#f8fafc',
    borderColor: '#dfe7f4',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: '#0f172a',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkRow: { flexDirection: 'row', alignItems: 'center' },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#c4cedd',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: { backgroundColor: '#1d4ed8', borderColor: '#1d4ed8' },
  checkmark: { color: '#fff', fontSize: 12, fontWeight: '700', lineHeight: 14 },
  mutedText: { color: '#5b6475', fontSize: 14 },
  linkText: { color: '#1d4ed8', fontWeight: '600', fontSize: 14 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#e2e8f0' },
  dividerText: {
    marginHorizontal: 12,
    color: '#64748b',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#dbe4f1',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonPressed: { backgroundColor: '#eef4ff' },
  secondaryButtonText: { color: '#0f172a', fontSize: 15, fontWeight: '600' },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
});
