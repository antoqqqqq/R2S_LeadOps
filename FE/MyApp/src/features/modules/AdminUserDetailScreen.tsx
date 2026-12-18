import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { FeedbackBanner, useToast } from '../../components/common/Feedback';
import { FormInput } from '../../components/common/FormInput';
import { SelectField } from '../../components/common/SelectField';
import { StackHeader } from '../../components/layout/StackHeader';
import { useDemoAccount } from '../../hooks/useDemoAccount';
import {
  getAdminUser,
  getAdminUserLeads,
  resetAdminUserPassword,
  setAdminUserLocked,
  updateAdminUser,
} from '../../services/adminUserService';
import { getOrganizations } from '../../services/organizationService';
import type { ApiAdminUserRequest, ApiLeadResponse, ApiOrganization, ApiUserResponse, ApiUserRole } from '../../types/api';
import { colors, font, radius, spacing } from '../../theme';

type UserForm = { fullName: string; email: string; phone: string; organizationId: string | null; role: ApiUserRole };
const ROLE_LABELS: Record<ApiUserRole, string> = { ADMIN: 'Quản trị viên', MANAGER: 'Quản lý', STAFF: 'Nhân viên' };

export default function AdminUserDetailScreen() {
  const router = useRouter();
  const { show } = useToast();
  const account = useDemoAccount();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [user, setUser] = useState<ApiUserResponse | null>(null);
  const [leads, setLeads] = useState<ApiLeadResponse[]>([]);
  const [organizations, setOrganizations] = useState<ApiOrganization[]>([]);
  const [form, setForm] = useState<UserForm | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const canManage = account.role === 'Admin';

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [record, assignedLeads] = await Promise.all([getAdminUser(id), getAdminUserLeads(id)]);
        if (!active) return;
        setUser(record);
        setLeads(assignedLeads);
        setForm({
          fullName: record.fullName,
          email: record.email,
          phone: record.phone ?? '',
          organizationId: record.organizationId ? String(record.organizationId) : null,
          role: record.role,
        });
        if (canManage) {
          const response = await getOrganizations({ page: 0, size: 100 });
          if (active) setOrganizations(response.content);
        }
        setError('');
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : 'Không thể tải thông tin tài khoản.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [canManage, id]);

  const updateForm = <K extends keyof UserForm>(key: K, value: UserForm[K]) => {
    setForm((current) => current ? { ...current, [key]: value } : current);
  };

  const save = async () => {
    if (!user || !form || submitting) return;
    const organizationId = Number(form.organizationId);
    if (!form.fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      || !Number.isInteger(organizationId) || organizationId < 1) {
      setError('Họ tên, email hợp lệ và tổ chức là bắt buộc.');
      return;
    }
    setSubmitting(true);
    try {
      const request: ApiAdminUserRequest = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        organizationId,
        role: form.role,
      };
      const updated = await updateAdminUser(String(user.id), request);
      setUser(updated);
      show({ type: 'success', message: 'Thông tin tài khoản đã được cập nhật.' });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật tài khoản.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetPassword = async () => {
    if (!user || submitting) return;
    if (newPassword.length < 8) {
      setError('Mật khẩu mới cần ít nhất 8 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setSubmitting(true);
    try {
      await resetAdminUserPassword(String(user.id), newPassword);
      setNewPassword('');
      setConfirmPassword('');
      show({ type: 'success', message: 'Mật khẩu đã được đặt lại.' });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể đặt lại mật khẩu.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleLock = async () => {
    if (!user || submitting) return;
    setSubmitting(true);
    try {
      const updated = await setAdminUserLocked(String(user.id), user.status === 'ACTIVE');
      setUser(updated);
      show({ type: 'success', message: `Đã ${updated.status === 'LOCKED' ? 'khóa' : 'mở khóa'} tài khoản.` });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật trạng thái tài khoản.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StackHeader title="Chi tiết tài khoản" onBack={() => router.back()} />
      {loading ? <View style={styles.empty}><Text style={styles.value}>Đang tải tài khoản…</Text></View> : user && form ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {error ? <FeedbackBanner type="error" message={error} /> : null}
          <View style={styles.card}>
            <Text style={styles.name}>{user.fullName}</Text>
            <Text style={styles.value}>{user.email}</Text>
            <Text style={styles.value}>Trạng thái: {user.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}</Text>
            <Text style={styles.value}>Tổ chức: {user.organizationName ?? 'Chưa gán'}</Text>
            <Text style={styles.value}>Tạo lúc: {new Date(user.createdAt).toLocaleString('vi-VN')}</Text>
          </View>
          {canManage ? (
            <>
              <Text style={styles.sectionTitle}>Cập nhật thông tin</Text>
              <FormInput label="Họ và tên" required value={form.fullName} onChangeText={(value) => updateForm('fullName', value)} maxLength={100} />
              <FormInput label="Email" required value={form.email} onChangeText={(value) => updateForm('email', value)} keyboardType="email-address" autoCapitalize="none" />
              <FormInput label="Số điện thoại" value={form.phone} onChangeText={(value) => updateForm('phone', value)} keyboardType="phone-pad" />
              <SelectField
                label="Tổ chức"
                required
                value={form.organizationId}
                onChange={(value) => updateForm('organizationId', value)}
                options={organizations.map((organization) => ({ value: String(organization.id), label: organization.name }))}
              />
              <SelectField
                label="Vai trò"
                required
                value={form.role}
                onChange={(value) => { if (value === 'ADMIN' || value === 'MANAGER' || value === 'STAFF') updateForm('role', value); }}
                options={Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))}
              />
              <AppButton title="Lưu thay đổi" onPress={save} loading={submitting} disabled={submitting} fullWidth />
              <AppButton
                title={user.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                variant="secondary"
                onPress={toggleLock}
                disabled={submitting}
                fullWidth
              />
              <Text style={styles.sectionTitle}>Đặt lại mật khẩu</Text>
              <FormInput label="Mật khẩu mới" required secureTextEntry value={newPassword} onChangeText={setNewPassword} maxLength={128} />
              <FormInput label="Xác nhận mật khẩu mới" required secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} maxLength={128} />
              <AppButton title="Đặt lại mật khẩu" onPress={resetPassword} loading={submitting} disabled={submitting} fullWidth />
            </>
          ) : null}
          <Text style={styles.sectionTitle}>Lead được giao ({leads.length})</Text>
          {leads.map((lead) => (
            <View key={lead.id} style={styles.leadRow}>
              <Text style={styles.value}>{lead.fullName}</Text>
              <Text style={styles.leadDetail}>{lead.leadStage ?? 'Chưa có trạng thái'} · {lead.totalScore} điểm</Text>
            </View>
          ))}
          {!leads.length ? <Text style={styles.value}>Chưa có Lead được giao.</Text> : null}
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.value}>{error || 'Không tìm thấy tài khoản.'}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl },
  card: { padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.md },
  name: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  value: { color: colors.inkSoft, fontSize: font.small, lineHeight: 20 },
  sectionTitle: { color: colors.ink, fontSize: font.body, fontWeight: '800', marginTop: spacing.sm },
  leadRow: { padding: spacing.md, gap: spacing.xs, borderRadius: radius.md, backgroundColor: colors.surface },
  leadDetail: { color: colors.inkSoft, fontSize: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
});
