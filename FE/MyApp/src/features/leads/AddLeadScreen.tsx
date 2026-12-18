import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { FeedbackBanner, useToast } from '../../components/common/Feedback';
import { CsvImportWizard } from '../../components/lead/CsvImportWizard';
import { ImportMethodSelector, type LeadImportMethod } from '../../components/lead/ImportMethodSelector';
import { ManualLeadForm } from '../../components/lead/ManualLeadForm';
import { StackHeader } from '../../components/layout/StackHeader';
import { createLead, type CreateLeadInput } from '../../services/leadService';
import { getActiveCourses } from '../../services/courseService';
import { confirmLeadCsv } from '../../services/leadCsvService';
import type { ApiCourse } from '../../types/api';
import { colors, font, spacing } from '../../theme';
import { useDemoAccount } from '../../hooks/useDemoAccount';

export default function AddLeadScreen() {
  const router = useRouter();
  const { show } = useToast();
  const account = useDemoAccount();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [method, setMethod] = useState<LeadImportMethod>(mode === 'csv' ? 'csv' : 'manual');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [courses, setCourses] = useState<ApiCourse[]>([]);
  const [courseError, setCourseError] = useState('');

  useEffect(() => {
    getActiveCourses()
      .then(setCourses)
      .catch((error) => setCourseError(error instanceof Error ? error.message : 'Không thể tải danh sách khóa học.'));
  }, []);

  const finishImport = async (importId: string) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await confirmLeadCsv(importId);
      show({
        type: result.failedRows ? 'warning' : 'success',
        message: `Đã nhập ${result.createdRows} Lead; bỏ qua ${result.skippedRows}, lỗi ${result.failedRows}.`,
        duration: 6000,
      });
      if (result.createdRows) router.replace('/leads');
    } finally {
      setIsSubmitting(false);
    }
  };

  const finishManual = async (lead: CreateLeadInput) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await createLead(lead);
      show({ type: 'success', message: 'Lead đã được lưu vào database.' });
      router.replace('/leads');
    } catch (error) {
      show({ type: 'error', message: error instanceof Error ? error.message : 'Không thể tạo Lead.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StackHeader title="Thêm Lead" subtitle="Tạo một Lead hoặc nhập từ CSV" onBack={() => router.back()} />
      {account.role === 'Staff' ? (
        <View style={styles.denied}>
          <Text style={styles.heading}>Không có quyền thêm Lead</Text>
          <Text style={styles.description}>Theo ma trận phân quyền, chỉ Manager và Admin được thêm Lead.</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.intro}>
            <Text style={styles.heading}>Chọn cách thêm Lead</Text>
            <Text style={styles.description}>Lead mới sẽ được lưu trực tiếp trên backend.</Text>
          </View>
          {courseError ? <FeedbackBanner type="error" message={`Không thể tải khóa học: ${courseError}`} /> : null}
          {!courses.length && !courseError ? <FeedbackBanner message="Đang tải danh sách khóa học..." /> : null}
          <ImportMethodSelector value={method} onChange={setMethod} />
          {method === 'manual' ? (
            <ManualLeadForm courses={courses} loading={isSubmitting || !courses.length} onSubmit={finishManual} onCancel={() => router.back()} />
          ) : (
            <CsvImportWizard courses={courses} loading={isSubmitting || !courses.length} onImport={finishImport} onCancel={() => router.back()} />
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg },
  intro: { gap: spacing.xs },
  heading: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  description: { color: colors.inkSoft, fontSize: font.small, lineHeight: 19 },
  denied: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
});
