import { useCallback, useEffect, useState } from 'react';
import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../../components/common/AppButton';
import { BottomSheet } from '../../../components/common/BottomSheet';
import { FeedbackBanner, useToast } from '../../../components/common/Feedback';
import { FormInput } from '../../../components/common/FormInput';
import { SearchBar } from '../../../components/common/SearchBar';
import { SelectField } from '../../../components/common/SelectField';
import { ModuleMetricGrid } from '../../../components/modules/ModuleMetricGrid';
import { ModuleRecordCard } from '../../../components/modules/ModuleRecordCard';
import { useDemoAccount } from '../../../hooks/useDemoAccount';
import { createAdminUser, getUsers, setAdminUserLocked } from '../../../services/adminUserService';
import { getOrganizations } from '../../../services/organizationService';
import type { ApiAdminUserRequest, ApiOrganization, ApiUserResponse, ApiUserRole, ApiUserStatus } from '../../../types/api';
import { colors, font, spacing } from '../../../theme';

type UserFilter = 'all' | 'active' | 'locked';
type UserForm = { fullName: string; email: string; phone: string; organizationId: string | null; role: ApiUserRole; password: string };
const EMPTY_FORM: UserForm = { fullName: '', email: '', phone: '', organizationId: null, role: 'STAFF', password: '' };
const ROLE_LABELS: Record<ApiUserRole, string> = { ADMIN: 'Quản trị viên', MANAGER: 'Quản lý', STAFF: 'Nhân viên' };

export function UsersModuleScreen() {
  const router = useRouter();
  const account = useDemoAccount();
  const { show } = useToast();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<UserFilter>('all');
  const [users, setUsers] = useState<ApiUserResponse[]>([]);
  const [organizations, setOrganizations] = useState<ApiOrganization[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<UserForm>(EMPTY_FORM);

  const loadUsers = useCallback(async () => {
    try {
      const status: ApiUserStatus | undefined = filter === 'all' ? undefined : filter === 'active' ? 'ACTIVE' : 'LOCKED';
      const response = await getUsers({ page: 0, size: 100, status, search });
      setUsers(response.content);
      setTotalUsers(response.totalElements);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể tải danh sách thành viên.');
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    let active = true;
    const status: ApiUserStatus | undefined = filter === 'all' ? undefined : filter === 'active' ? 'ACTIVE' : 'LOCKED';
    getUsers({ page: 0, size: 100, status, search })
      .then((response) => {
        if (!active) return;
        setUsers(response.content);
        setTotalUsers(response.totalElements);
        setError('');
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Không thể tải danh sách thành viên.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [filter, search]);

  useEffect(() => {
    if (account.role !== 'Admin') return;
    getOrganizations({ page: 0, size: 100 })
      .then((response) => setOrganizations(response.content))
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Không thể tải danh sách tổ chức.'));
  }, [account.role]);

  const updateForm = <K extends keyof UserForm>(key: K, value: UserForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const createUser = async () => {
    const organizationId = Number(form.organizationId);
    if (!form.fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      || form.password.length < 8 || !Number.isInteger(organizationId) || organizationId < 1) {
      setError('Nhập họ tên, email hợp lệ, mật khẩu tối thiểu 8 ký tự và tổ chức.');
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      const request: ApiAdminUserRequest & { password: string } = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        organizationId,
        role: form.role,
        password: form.password,
      };
      await createAdminUser(request);
      setForm(EMPTY_FORM);
      setFormOpen(false);
      show({ type: 'success', message: 'Tài khoản đã được tạo.' });
      setLoading(true);
      await loadUsers();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể tạo tài khoản.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleLock = async (user: ApiUserResponse) => {
    try {
      await setAdminUserLocked(String(user.id), user.status === 'ACTIVE');
      show({ type: 'success', message: `Đã ${user.status === 'ACTIVE' ? 'khóa' : 'mở khóa'} tài khoản.` });
      setLoading(true);
      await loadUsers();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật trạng thái tài khoản.');
    }
  };

  const activeCount = users.filter((user) => user.status === 'ACTIVE').length;
  const lockedCount = users.filter((user) => user.status === 'LOCKED').length;

  return (
    <View style={styles.content}>
      <ModuleMetricGrid items={[
        { label: 'Tổng tài khoản', value: totalUsers },
        { label: 'Đang hoạt động', value: activeCount },
        { label: 'Đã khóa', value: lockedCount },
      ]} />
      {error ? <FeedbackBanner type="error" message={error} /> : null}
      {account.role === 'Admin' ? <AppButton title="Thêm thành viên" onPress={() => setFormOpen(true)} fullWidth /> : null}
      <SearchBar value={search} onChangeText={(value) => { setLoading(true); setSearch(value); }} placeholder="Tìm tên, email hoặc vai trò" />
      <View style={styles.filters}>
        {(['all', 'active', 'locked'] as const).map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === value }}
            onPress={() => { setLoading(true); setFilter(value); }}
            style={[styles.filter, filter === value && styles.filterActive]}
          >
            <Text style={[styles.filterText, filter === value && styles.filterTextActive]}>
              {value === 'all' ? 'Tất cả' : value === 'active' ? 'Hoạt động' : 'Đã khóa'}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.sectionTitle}>{loading ? 'Đang tải thành viên…' : `Thành viên (${users.length})`}</Text>
      {users.length ? users.map((user) => (
        <View key={user.id} style={styles.userCard}>
          <ModuleRecordCard
            title={user.fullName}
            subtitle={user.email}
            detail={`Vai trò: ${ROLE_LABELS[user.role]}${user.organizationName ? ` · ${user.organizationName}` : ''}`}
            badge={user.status === 'LOCKED' ? 'Đã khóa' : 'Hoạt động'}
            badgeTone={user.status === 'LOCKED' ? 'error' : 'success'}
            actionLabel={account.role === 'Admin' ? (user.status === 'LOCKED' ? 'Mở khóa' : 'Khóa tài khoản') : undefined}
            onAction={account.role === 'Admin' ? () => { void toggleLock(user); } : undefined}
          />
          <Pressable accessibilityRole="button" onPress={() => router.push(`/admin/user/${user.id}` as Href)}>
            <Text style={styles.detailLink}>Chi tiết · chỉnh sửa · đặt lại mật khẩu</Text>
          </Pressable>
        </View>
      )) : !loading ? <Text style={styles.empty}>Không tìm thấy thành viên phù hợp.</Text> : null}

      {account.role === 'Admin' ? <BottomSheet
        visible={formOpen}
        onClose={() => setFormOpen(false)}
        title="Tạo tài khoản"
        actions={<AppButton title="Tạo tài khoản" onPress={createUser} loading={submitting} disabled={submitting} fullWidth />}
      >
        <View style={styles.form}>
          <FormInput label="Họ và tên" required value={form.fullName} onChangeText={(value) => updateForm('fullName', value)} maxLength={100} />
          <FormInput label="Email" required value={form.email} onChangeText={(value) => updateForm('email', value)} keyboardType="email-address" autoCapitalize="none" />
          <FormInput label="Số điện thoại" value={form.phone} onChangeText={(value) => updateForm('phone', value)} keyboardType="phone-pad" />
          <FormInput label="Mật khẩu ban đầu" required secureTextEntry value={form.password} onChangeText={(value) => updateForm('password', value)} maxLength={128} />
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
        </View>
      </BottomSheet> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  filters: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  filter: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 999, backgroundColor: colors.surface },
  filterActive: { backgroundColor: colors.primary },
  filterText: { color: colors.inkSoft, fontSize: 12, fontWeight: '700' },
  filterTextActive: { color: '#FFFFFF' },
  sectionTitle: { color: colors.ink, fontSize: font.small, fontWeight: '800' },
  empty: { color: colors.inkSoft, fontSize: font.small, paddingVertical: spacing.md },
  userCard: { gap: spacing.xs },
  detailLink: { color: colors.primary, fontSize: 12, fontWeight: '700', paddingHorizontal: spacing.xs },
  form: { gap: spacing.md },
});
