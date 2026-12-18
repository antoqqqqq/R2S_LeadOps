import { StyleSheet, Text, View } from 'react-native';
import { ModuleMetricGrid } from '../../../components/modules/ModuleMetricGrid';
import { ModuleRecordCard } from '../../../components/modules/ModuleRecordCard';
import { mockData } from '../../../data/mockdata';
import { colors, font, spacing } from '../../../theme';

export function PipelineModuleScreen() {
  const stages = [...mockData.lead_statuses].sort((a, b) => a.order_index - b.order_index);
  const fields = [
    { title: 'Khóa học quan tâm', detail: 'Danh mục · Dữ liệu hiện có' },
    { title: 'Nguồn Lead', detail: 'Danh mục · Dữ liệu hiện có' },
    { title: 'Chiến dịch', detail: 'Chưa có dữ liệu trong snapshot' },
  ];

  return (
    <View style={styles.content}>
      <ModuleMetricGrid items={[
        { label: 'Giai đoạn', value: stages.length },
        { label: 'Giai đoạn kết thúc', value: stages.filter((stage) => stage.is_final).length },
        { label: 'Khóa học', value: mockData.courses.length },
        { label: 'Nguồn Lead', value: mockData.lead_sources.length },
      ]} />
      <Text style={styles.sectionTitle}>Pipeline Lead</Text>
      {stages.map((stage, index) => (
        <ModuleRecordCard
          key={stage.id}
          title={`${index + 1}. ${stage.name}`}
          subtitle={`Mã: ${stage.code}`}
          detail={stage.is_final ? 'Giai đoạn kết thúc' : 'Giai đoạn đang xử lý'}
          badge={stage.is_final ? 'Kết thúc' : `Bước ${index + 1}`}
          badgeTone={stage.is_final ? 'success' : 'primary'}
        />
      ))}
      <Text style={styles.sectionTitle}>Trường và danh mục dữ liệu</Text>
      {fields.map((field) => (
        <ModuleRecordCard key={field.title} title={field.title} detail={field.detail} />
      ))}
      <Text style={styles.footer}>Cấu hình pipeline và trường tùy chỉnh chưa có API quản trị để chỉnh sửa.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  sectionTitle: { color: colors.ink, fontSize: font.small, fontWeight: '800' },
  footer: { color: colors.inkSoft, fontSize: 11, lineHeight: 16, textAlign: 'center' },
});
