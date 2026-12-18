import type { ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { AppPage } from '../../constants/pagePermissions';
import { canAccessPage } from '../../constants/pagePermissions';
import { useDemoAccount } from '../../hooks/useDemoAccount';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  page: AppPage;
  children: ReactNode;
};

export function PageAccessGate({ page, children }: Props) {
  const router = useRouter();
  const account = useDemoAccount();

  if (canAccessPage(account.role, page)) return children;

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Bạn không có quyền truy cập</Text>
      <Text style={styles.message}>Trang này chỉ dành cho Admin của tổ chức.</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace('/dashboard')}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonText}>Về Tổng quan</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.canvas,
    gap: spacing.md,
  },
  title: { color: colors.ink, fontSize: font.title, fontWeight: '800', textAlign: 'center' },
  message: { color: colors.inkSoft, fontSize: font.body, textAlign: 'center' },
  button: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.primary },
  buttonPressed: { opacity: 0.8 },
  buttonText: { color: '#fff', fontSize: font.label, fontWeight: '700' },
});
