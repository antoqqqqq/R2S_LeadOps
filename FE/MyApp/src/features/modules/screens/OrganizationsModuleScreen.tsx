import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../../components/common/AppButton';
import { BottomSheet } from '../../../components/common/BottomSheet';
import { FeedbackBanner, useToast } from '../../../components/common/Feedback';
import { FormInput } from '../../../components/common/FormInput';
import { SearchBar } from '../../../components/common/SearchBar';
import { ModuleMetricGrid } from '../../../components/modules/ModuleMetricGrid';
import { ModuleRecordCard } from '../../../components/modules/ModuleRecordCard';
import { useDemoAccount } from '../../../hooks/useDemoAccount';
import { createOrganization, getOrganizations, setOrganizationActive, updateOrganization } from '../../../services/organizationService';
import type { ApiOrganization, ApiOrganizationRequest } from '../../../types/api';
import { colors, font, spacing } from '../../../theme';

type OrganizationForm = { name: string; code: string; contactEmail: string; phone: string; address: string };
const EMPTY_FORM: OrganizationForm = { name: '', code: '', contactEmail: '', phone: '', address: '' };

export function OrganizationsModuleScreen() {
  const account = useDemoAccount();
  const { show } = useToast();
  const [organizations, setOrganizations] = useState<ApiOrganization[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<OrganizationForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (account.role !== 'Admin') return;
    try {
      const response = await getOrganizations({ page: 0, size: 100, search });
      setOrganizations(response.content);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể tải danh sách tổ chức.');
    } finally {
      setLoading(false);
    }
  }, [account.role, search]);

  useEffect(() => {
    let active = true;
    if (account.role !== 'Admin') return () => { active = false; };
    getOrganizations({ page: 0, size: 100, search })
      .then((response) => {
        if (!active) return;
        setOrganizations(response.content);
        setError('');
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Không thể tải danh sách tổ chức.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [account.role, search]);

  const openForm = (organization?: ApiOrganization) => {
    setEditingId(organization ? String(organization.id) : null);
    setForm(organization ? {
      name: organization.name,
      code: organization.code,
      contactEmail: organization.contactEmail ?? '',
      phone: organization.phone ?? '',
      address: organization.address ?? '',
    } : EMPTY_FORM);
    setFormOpen(true);
  };

  const updateForm = <K extends keyof OrganizationForm>(key: K, value: OrganizationForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      setError('Tên tổ chức và mã tổ chức là bắt buộc.');
      return;
    }
    if (form.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      setError('Email liên hệ chưa hợp lệ.');
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      const request: ApiOrganizationRequest = {
        name: form.name.trim(),
        code: form.code.trim(),
        contactEmail: form.contactEmail.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
      };
      if (editingId) await updateOrganization(editingId, request);
      else await createOrganization(request);
      setFormOpen(false);
      show({ type: 'success', message: `Đã ${editingId ? 'cập nhật' : 'tạo'} tổ chức.` });
      setLoading(true);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể lưu tổ chức.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (organization: ApiOrganization) => {
    try {
      await setOrganizationActive(String(organization.id), organization.status !== 'ACTIVE');
      show({ type: 'success', message: `Đã ${organization.status === 'ACTIVE' ? 'ngừng hoạt động' : 'kích hoạt'} tổ chức.` });
      setLoading(true);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật tổ chức.');
    }
  };

  if (account.role !== 'Admin') {
    return <FeedbackBanner type="warning" message="Chỉ quản trị viên mới có quyền quản lý tổ chức." />;
  }

  const activeCount = organizations.filter((organization) => organization.status === 'ACTIVE').length;
  return (
    <View style={styles.content}>
      <ModuleMetricGrid items={[
        { label: 'Tổ chức', value: organizations.length },
        { label: 'Đang hoạt động', value: activeCount },
        { label: 'Không hoạt động', value: organizations.length - activeCount },
      ]} />
      {error ? <FeedbackBanner type="error" message={error} /> : null}
      <AppButton title="Thêm tổ chức" onPress={() => openForm()} fullWidth />
      <SearchBar value={search} onChangeText={(value) => { setLoading(true); setSearch(value); }} placeholder="Tìm tên hoặc mã tổ chức" />
      {loading ? <Text style={styles.empty}>Đang tải tổ chức…</Text> : organizations.map((organization) => (
        <View key={organization.id} style={styles.organization}>
          <ModuleRecordCard
            title={organization.name}
            subtitle={`${organization.code} · ${organization.contactEmail ?? 'Chưa có email'}`}
            detail={`${organization.userCount} tài khoản${organization.phone ? ` · ${organization.phone}` : ''}${organization.address ? ` · ${organization.address}` : ''}`}
            badge={organization.status === 'ACTIVE' ? 'Hoạt động' : 'Ngừng hoạt động'}
            badgeTone={organization.status === 'ACTIVE' ? 'success' : 'warning'}
            actionLabel="Sửa thông tin"
            onAction={() => openForm(organization)}
          />
          <AppButton
            title={organization.status === 'ACTIVE' ? 'Ngừng hoạt động' : 'Kích hoạt'}
            variant="secondary"
            onPress={() => { void toggleActive(organization); }}
            fullWidth
          />
        </View>
      ))}
      {!loading && !organizations.length ? <Text style={styles.empty}>Chưa có tổ chức phù hợp.</Text> : null}
      <BottomSheet
        visible={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Cập nhật tổ chức' : 'Tạo tổ chức'}
        actions={<AppButton title="Lưu tổ chức" onPress={save} loading={submitting} disabled={submitting} fullWidth />}
      >
        <View style={styles.form}>
          <FormInput label="Tên tổ chức" required value={form.name} onChangeText={(value) => updateForm('name', value)} maxLength={150} />
          <FormInput label="Mã tổ chức" required value={form.code} onChangeText={(value) => updateForm('code', value)} maxLength={50} autoCapitalize="characters" />
          <FormInput label="Email liên hệ" value={form.contactEmail} onChangeText={(value) => updateForm('contactEmail', value)} keyboardType="email-address" autoCapitalize="none" maxLength={255} />
          <FormInput label="Số điện thoại" value={form.phone} onChangeText={(value) => updateForm('phone', value)} keyboardType="phone-pad" maxLength={30} />
          <FormInput label="Địa chỉ" value={form.address} onChangeText={(value) => updateForm('address', value)} multiline maxLength={500} />
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  empty: { color: colors.inkSoft, fontSize: font.small, paddingVertical: spacing.md },
  organization: { gap: spacing.xs },
  form: { gap: spacing.md },
});
