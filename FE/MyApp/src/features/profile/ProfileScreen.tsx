import { useRouter, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/common/BottomSheet';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { AccountSettingsCard } from '../../components/profile/AccountSettingsCard';
import { LogoutButton } from '../../components/profile/LogoutButton';
import { PersonalSettingsCard } from '../../components/profile/PersonalSettingsCard';
import { StaffProfileCard } from '../../components/profile/StaffProfileCard';
import { StaffWorkInfoCard } from '../../components/profile/StaffWorkInfoCard';
import { WorkScopeNotice } from '../../components/profile/WorkScopeNotice';
import { ADMIN_TABS, BottomNavigation, DEFAULT_TABS, MANAGER_TABS } from '../../components/layout/BottomNavigation';
import { StackHeader } from '../../components/layout/StackHeader';
import { useToast } from '../../components/common/Feedback';
import { PROFILE_PREFERENCES as PREFERENCES } from '../../constants/profile';
import { getCurrentStaffProfile } from '../../services/profileService';
import { getUnreadNotificationCount } from '../../services/notificationService';
import { colors, font, spacing } from '../../theme';
import { useDemoAccount } from '../../hooks/useDemoAccount';
import { logout } from '../../services/authService';

type PreferencePicker = keyof typeof PREFERENCES | null;

export default function ProfileScreen() {
  const router = useRouter();
  const { show } = useToast();
  useDemoAccount();
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getCurrentStaffProfile>> | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [language, setLanguage] = useState('Tiếng Việt');
  const [timezone, setTimezone] = useState('GMT+7 · Việt Nam');
  const [picker, setPicker] = useState<PreferencePicker>(null);
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    getCurrentStaffProfile().then(setProfile).catch((error) => {
      Alert.alert('Không thể tải hồ sơ', error instanceof Error ? error.message : 'Đã xảy ra lỗi.');
    });
  }, []);

  const showBackendNotice = (feature: string) => {
    Alert.alert(
      feature,
      'Chức năng này cần được kết nối với dịch vụ tài khoản của R2S Academy.',
    );
  };

  const selectPreference = (value: string) => {
    if (picker === 'language') setLanguage(value);
    if (picker === 'timezone') setTimezone(value);
    setPicker(null);
  };

  return (
    <View style={styles.screen}>
      <StackHeader title="Cá nhân" subtitle="Thông tin và tài khoản" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {profile ? <StaffProfileCard profile={profile} /> : null}
        {profile ? <StaffWorkInfoCard profile={profile} /> : null}
        <AccountSettingsCard
          onChangePassword={() => router.push('/account/password' as Href)}
          onManageDevices={() => showBackendNotice('Thiết bị và phiên đăng nhập')}
        />
        <PersonalSettingsCard
          notificationsEnabled={notificationsEnabled}
          language={language}
          timezone={timezone}
          onNotificationsChange={setNotificationsEnabled}
          onLanguagePress={() => setPicker('language')}
          onTimezonePress={() => setPicker('timezone')}
        />
        {profile ? <WorkScopeNotice organization={profile.organization} /> : null}
        <LogoutButton onPress={() => setShowLogoutConfirmation(true)} />
      </ScrollView>

      <BottomNavigation
        activeKey="profile"
        tabs={(profile?.role === 'Admin' ? ADMIN_TABS : profile?.role === 'Manager' ? MANAGER_TABS : DEFAULT_TABS).map((tab) =>
          tab.key === 'notifications' ? { ...tab, badgeCount: getUnreadNotificationCount() } : tab,
        )}
        onChange={(key) => {
          if (key === 'dashboard') router.push('/dashboard');
          else if (key === 'leads') router.push('/leads');
          else if (key === 'assignment') router.push('/assignment');
          else if (key === 'activities') router.push('/activities');
          else if (key === 'modules') router.push('/modules');
          else if (key === 'notifications') router.push('/notifications');
        }}
      />

      <BottomSheet
        visible={picker !== null}
        onClose={() => setPicker(null)}
        title={picker === 'language' ? 'Chọn ngôn ngữ' : 'Chọn múi giờ'}
      >
        {picker ? PREFERENCES[picker].map((option) => {
          const current = picker === 'language' ? language : timezone;
          return (
            <Pressable
              key={option.value}
              onPress={() => selectPreference(option.value)}
              accessibilityRole="button"
              style={styles.preference}
            >
              <Text style={[styles.preferenceLabel, current === option.value && styles.preferenceSelected]}>
                {option.label}
              </Text>
              {current === option.value ? <Text style={styles.check}>✓</Text> : null}
            </Pressable>
          );
        }) : null}
      </BottomSheet>

      <ConfirmDialog
        visible={showLogoutConfirmation}
        title="Đăng xuất?"
        message="Bạn sẽ quay về màn hình đăng nhập."
        confirmLabel="Đăng xuất"
        destructive
        onCancel={() => setShowLogoutConfirmation(false)}
        loading={isLoggingOut}
        onConfirm={async () => {
          if (isLoggingOut) return;
          setIsLoggingOut(true);
          try {
            await logout();
            setShowLogoutConfirmation(false);
            show({ type: 'success', message: 'Đã đăng xuất thành công.' });
            router.replace('/(tabs)');
          } catch (error) {
            show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể đăng xuất.' });
          } finally {
            setIsLoggingOut(false);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl },
  preference: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  preferenceLabel: { color: colors.ink, fontSize: font.body },
  preferenceSelected: { color: colors.primary, fontWeight: '700' },
  check: { color: colors.primary, fontSize: font.body, fontWeight: '800' },
});
