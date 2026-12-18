import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppButton } from '../../components/common/AppButton';
import { useToast } from '../../components/common/Feedback';
import { SelectField } from '../../components/common/SelectField';
import { BottomNavigation, ADMIN_TABS, MANAGER_TABS } from '../../components/layout/BottomNavigation';
import { StackHeader } from '../../components/layout/StackHeader';
import { LeadCard } from '../../components/lead/LeadCard';
import { getUnreadNotificationCount } from '../../services/notificationService';
import { assignLeads, getLeads, refreshLeads } from '../../services/leadService';
import { getStaffUsers } from '../../services/adminUserService';
import { colors, font, radius, spacing } from '../../theme';
import { useDemoAccount } from '../../hooks/useDemoAccount';

export default function AssignmentScreen() {
  const router = useRouter();
  const { show } = useToast();
  const account = useDemoAccount();
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [staffId, setStaffId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [leads, setLeads] = useState(getLeads);
  const [staff, setStaff] = useState<Awaited<ReturnType<typeof getStaffUsers>>>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    Promise.all([refreshLeads(), getStaffUsers()])
      .then(([, users]) => {
        setLeads(getLeads());
        setStaff(users);
      })
      .catch((error) => Alert.alert('Không thể tải dữ liệu phân công', error instanceof Error ? error.message : 'Đã xảy ra lỗi.'));
  }, []);
  const selectedStaff = staff.find((user) => String(user.id) === staffId);

  const assign = () => {
    if (!selectedLeadIds.length || !selectedStaff) {
      Alert.alert('Chưa đủ thông tin', 'Chọn ít nhất một Lead và nhân viên được phân công.');
      return;
    }
    if (selectedLeadIds.length > 500) {
      Alert.alert('Vượt quá giới hạn', 'Mỗi lần chỉ có thể phân công tối đa 500 Lead.');
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);
    assignLeads(selectedLeadIds, String(selectedStaff.id))
      .then((result) => {
        setIsSubmitting(false);
        setLeads(getLeads());
        setRevision((value) => value + 1);
        show({
          type: result.failed.length ? 'warning' : 'success',
          message: `Đã phân công ${result.assignedLeadIds.length} Lead; thất bại ${result.failed.length}.`,
        });
        setSelectedLeadIds([]);
      })
      .catch((error) => {
        setIsSubmitting(false);
        show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể phân công Lead.' });
      });
  };

  const tabs = account.role === 'Admin' ? ADMIN_TABS : MANAGER_TABS;

  return (
    <View style={styles.screen}>
      <StackHeader title="Phân công Lead" subtitle="Phân Lead cho nhân viên" />
      {account.role === 'Staff' ? (
        <View style={styles.denied}>
          <Text style={styles.deniedTitle}>Không khả dụng</Text>
          <Text style={styles.copy}>Tài khoản Staff không có quyền truy cập chức năng phân công.</Text>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.intro}>
              <Text style={styles.heading}>Phân công cho nhân viên</Text>
              <Text style={styles.copy}>Chọn Lead cần chuyển giao, sau đó chọn nhân viên phụ trách.</Text>
            </View>
            <Text style={styles.notice}>Danh sách nhân viên và phân công được tải từ backend.</Text>
            <SelectField
              label="Nhân viên phụ trách"
              required
              value={staffId}
              onChange={setStaffId}
              placeholder="Chọn nhân viên"
              options={staff.map((user) => ({ value: String(user.id), label: user.fullName }))}
            />
            <Text style={styles.listHeading}>Chọn Lead ({leads.length}) · Đã chọn {selectedLeadIds.length}</Text>
            {leads.map((lead) => (
              <LeadCard
                key={`${lead.id}-${revision}`}
                lead={lead}
                showOwner
                selectMode
                selected={selectedLeadIds.includes(lead.id)}
                onPress={() => setSelectedLeadIds((current) => current.includes(lead.id)
                  ? current.filter((id) => id !== lead.id)
                  : current.length < 500 ? [...current, lead.id] : current)}
              />
            ))}
            {!leads.length ? <Text style={styles.copy}>Chưa có Lead để phân công.</Text> : null}
          </ScrollView>
          <View style={styles.footer}>
            <AppButton
              title={selectedLeadIds.length && selectedStaff ? `Phân công ${selectedLeadIds.length} Lead cho ${selectedStaff.fullName}` : 'Chọn Lead và nhân viên'}
              onPress={assign}
              loading={isSubmitting}
              disabled={!selectedLeadIds.length || !selectedStaff || isSubmitting}
              fullWidth
            />
          </View>
        </>
      )}
      <BottomNavigation
        activeKey="assignment"
        tabs={tabs.map((tab) => tab.key === 'notifications'
          ? { ...tab, badgeCount: getUnreadNotificationCount() }
          : tab)}
        onChange={(key) => {
          if (key === 'dashboard') router.push('/dashboard');
          else if (key === 'leads') router.push('/leads');
          else if (key === 'assignment') return;
          else if (key === 'modules') router.push('/modules');
          else if (key === 'notifications') router.push('/notifications');
          else if (key === 'profile') router.push('/profile');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl },
  intro: { gap: spacing.xs },
  heading: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  copy: { color: colors.inkSoft, fontSize: font.small, lineHeight: 19 },
  notice: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primaryTint, color: colors.primary, fontSize: 12, lineHeight: 18 },
  listHeading: { color: colors.ink, fontSize: font.body, fontWeight: '800', marginTop: spacing.sm },
  footer: { padding: spacing.md, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line },
  denied: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  deniedTitle: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
});
