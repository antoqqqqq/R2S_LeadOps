import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { FeedbackBanner, useToast } from '../../components/common/Feedback';
import { FormInput } from '../../components/common/FormInput';
import { SelectField } from '../../components/common/SelectField';
import { StackHeader } from '../../components/layout/StackHeader';
import { maskPhoneNumber } from '../../components/lead/phoneUtils';
import { useDemoAccount } from '../../hooks/useDemoAccount';
import { getStaffUsers } from '../../services/adminUserService';
import { getLeadById, refreshLead, updateLeadDemo } from '../../services/leadService';
import { colors, font, radius, spacing } from '../../theme';
import type { ApiUpdateLeadRequest } from '../../types/api';

export default function EditLeadScreen() {
  const router = useRouter();
  const { show } = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const account = useDemoAccount();
  const [lead, setLead] = useState(() => getLeadById(id));
  const [staff, setStaff] = useState<Awaited<ReturnType<typeof getStaffUsers>>>([]);
  const [loadError, setLoadError] = useState('');
  const [values, setValues] = useState<ApiUpdateLeadRequest>(() => ({
    fullName: lead?.name ?? '',
    phone: lead?.phone ?? '',
    email: lead?.email ?? '',
    currentLevel: lead?.currentLevel ?? '',
    careerGoal: lead?.careerGoal ?? '',
    painPoint: lead?.painPoint ?? '',
    startTimeline: lead?.startTimeline ?? '',
    preferredChannel: lead?.preferredChannel ?? '',
    doNotContact: lead?.doNotContact ?? false,
  }));
  const [ownerId, setOwnerId] = useState(lead?.ownerId ?? null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const staffRequest = account.role === 'Staff' ? Promise.resolve([]) : getStaffUsers({ page: 0, size: 100 });
    Promise.all([refreshLead(id), staffRequest])
      .then(([record, staffUsers]) => {
        if (!active) return;
        setLead(record);
        setStaff(staffUsers);
        setOwnerId(record.ownerId ?? null);
        setValues({
          fullName: record.name,
          phone: record.phone ?? '',
          email: record.email ?? '',
          currentLevel: record.currentLevel ?? '',
          careerGoal: record.careerGoal ?? '',
          painPoint: record.painPoint ?? '',
          startTimeline: record.startTimeline ?? '',
          preferredChannel: record.preferredChannel ?? '',
          doNotContact: record.doNotContact ?? false,
        });
        setLoadError('');
      })
      .catch((error) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Không thể tải dữ liệu Lead.');
      });
    return () => { active = false; };
  }, [account.role, id]);

  const setField = <K extends keyof ApiUpdateLeadRequest>(field: K, value: ApiUpdateLeadRequest[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const save = async () => {
    if (!lead || isSubmitting) return;
    setIsSubmitting(true);
    const selectedUser = staff.find((user) => String(user.id) === ownerId);
    try {
      await updateLeadDemo(id, values, selectedUser
        ? { id: String(selectedUser.id), name: selectedUser.fullName }
        : undefined);
      show({ type: 'success', message: 'Thông tin Lead đã được cập nhật.' });
      router.back();
    } catch (error) {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể cập nhật Lead.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StackHeader title="Chỉnh sửa Lead" onBack={() => router.back()} />
      {lead ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {loadError ? <FeedbackBanner type="error" message={loadError} /> : null}
          <Text style={styles.notice}>Thay đổi sẽ được cập nhật trực tiếp trên backend.</Text>
          <FormInput label="Họ và tên" required value={values.fullName ?? ''} maxLength={100} onChangeText={(value) => setField('fullName', value)} />
          {account.role === 'Staff' ? (
            <Text style={styles.ownerText}>
              Số điện thoại: {lead.phone ? maskPhoneNumber(lead.phone) : 'Chưa có'}
            </Text>
          ) : (
            <FormInput label="Số điện thoại" required value={values.phone ?? ''} keyboardType="phone-pad" maxLength={20} onChangeText={(value) => setField('phone', value)} />
          )}
          <FormInput label="Email" value={values.email ?? ''} keyboardType="email-address" autoCapitalize="none" onChangeText={(value) => setField('email', value)} />
          <FormInput label="Trình độ hiện tại" value={values.currentLevel ?? ''} onChangeText={(value) => setField('currentLevel', value)} />
          <FormInput label="Mục tiêu nghề nghiệp" value={values.careerGoal ?? ''} onChangeText={(value) => setField('careerGoal', value)} />
          <FormInput label="Nhu cầu / khó khăn" value={values.painPoint ?? ''} multiline onChangeText={(value) => setField('painPoint', value)} />
          <FormInput label="Thời gian dự kiến bắt đầu" value={values.startTimeline ?? ''} onChangeText={(value) => setField('startTimeline', value)} />
          <FormInput label="Kênh liên hệ mong muốn" value={values.preferredChannel ?? ''} onChangeText={(value) => setField('preferredChannel', value)} />
          {account.role !== 'Staff' ? (
            <SelectField
              label="Nhân viên phụ trách"
              value={ownerId}
              onChange={setOwnerId}
              placeholder="Chọn nhân viên"
              options={staff.map((user) => ({ value: String(user.id), label: user.fullName }))}
            />
          ) : (
            <Text style={styles.ownerText}>Nhân viên phụ trách: {lead.ownerName ?? 'Chưa phân công'}</Text>
          )}
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: !!values.doNotContact }}
            onPress={() => setField('doNotContact', !values.doNotContact)}
            style={styles.checkRow}
          >
            <View style={[styles.checkbox, values.doNotContact && styles.checked]}>
              {values.doNotContact ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={styles.checkLabel}>Không liên hệ Lead này</Text>
          </Pressable>
          <View style={styles.actions}>
            <AppButton title="Hủy" variant="secondary" disabled={isSubmitting} style={styles.action} onPress={() => router.back()} />
            <AppButton title="Lưu thay đổi" loading={isSubmitting} disabled={isSubmitting} style={styles.action} onPress={save} />
          </View>
        </ScrollView>
      ) : (
        <View style={styles.empty}><Text style={styles.emptyText}>Không tìm thấy Lead.</Text></View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  notice: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primaryTint, color: colors.primary, fontSize: font.small, lineHeight: 18 },
  ownerText: { color: colors.inkSoft, fontSize: font.small },
  checkRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  checkbox: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center', borderRadius: 5, borderWidth: 1.5, borderColor: colors.line },
  checked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkmark: { color: '#fff', fontWeight: '800' },
  checkLabel: { color: colors.ink, fontSize: font.small },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  action: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: colors.inkSoft },
});
