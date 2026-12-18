import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ModuleMetricGrid } from '../../../components/modules/ModuleMetricGrid';
import { ModuleRecordCard } from '../../../components/modules/ModuleRecordCard';
import { WORKFLOW_EXAMPLES } from '../../../constants/moduleDemoData';
import { colors, font, spacing } from '../../../theme';
import { WorkflowEditorSheet, type EditableWorkflow } from '../WorkflowEditorSheet';

export function WorkflowsModuleScreen() {
  const [workflows, setWorkflows] = useState<EditableWorkflow[]>(() =>
    WORKFLOW_EXAMPLES.map((workflow) => ({ ...workflow })),
  );
  const [editingWorkflow, setEditingWorkflow] = useState<EditableWorkflow | null>(null);
  const activeCount = useMemo(() => workflows.filter((workflow) => workflow.active).length, [workflows]);

  const saveWorkflow = (updatedWorkflow: EditableWorkflow) => {
    setWorkflows((current) => current.map((workflow) =>
      workflow.id === updatedWorkflow.id ? updatedWorkflow : workflow,
    ));
    setEditingWorkflow(null);
  };

  return (
    <View style={styles.content}>
      <ModuleMetricGrid items={[
        { label: 'Workflow minh họa', value: workflows.length },
        { label: 'Đang bật', value: activeCount },
      ]} />
      <Text style={styles.intro}>Các quy trình dưới đây là ví dụ giao diện, không chạy tự động và không lấy từ database.</Text>
      {workflows.map((workflow) => (
        <ModuleRecordCard
          key={workflow.id}
          title={workflow.title}
          subtitle={workflow.trigger}
          detail={workflow.detail}
          badge={workflow.status}
          badgeTone={workflow.active ? 'success' : 'warning'}
          actionLabel="Chỉnh sửa"
          onAction={() => setEditingWorkflow(workflow)}
        />
      ))}
      {editingWorkflow ? (
        <WorkflowEditorSheet
          key={editingWorkflow.id}
          workflow={editingWorkflow}
          onClose={() => setEditingWorkflow(null)}
          onSave={saveWorkflow}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  intro: { color: colors.inkSoft, fontSize: font.small, lineHeight: 19 },
});
