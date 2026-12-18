import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { BottomSheet } from '../../components/common/BottomSheet';
import { FormInput } from '../../components/common/FormInput';
import { colors, font, radius, spacing } from '../../theme';

export type EditableWorkflow = {
  id: string;
  title: string;
  trigger: string;
  detail: string;
  status: string;
  active: boolean;
};

type Props = {
  workflow: EditableWorkflow;
  onClose: () => void;
  onSave: (workflow: EditableWorkflow) => void;
};

export function WorkflowEditorSheet({ workflow, onClose, onSave }: Props) {
  const [title, setTitle] = useState(workflow.title);
  const [trigger, setTrigger] = useState(workflow.trigger);
  const [detail, setDetail] = useState(workflow.detail);
  const [active, setActive] = useState(workflow.active);
  const [error, setError] = useState('');

  const save = () => {
    if (!title.trim() || !trigger.trim()) {
      setError('Vui lòng nhập tên và sự kiện kích hoạt workflow.');
      return;
    }

    onSave({
      ...workflow,
      title: title.trim(),
      trigger: trigger.trim(),
      detail: detail.trim(),
      active,
      status: active ? 'Đang bật' : 'Tạm dừng',
    });
  };

  return (
    <BottomSheet
      visible
      onClose={onClose}
      title="Chỉnh sửa workflow"
      actions={(
        <>
          <AppButton title="Hủy" variant="secondary" onPress={onClose} style={styles.button} />
          <AppButton title="Lưu thay đổi" onPress={save} style={styles.button} />
        </>
      )}
    >
      <View style={styles.form}>
        <Text style={styles.notice}>
          Thay đổi chỉ được giữ trong màn hình hiện tại, không chạy tự động và không lưu vào database.
        </Text>
        <FormInput
          label="Tên workflow"
          value={title}
          onChangeText={setTitle}
          placeholder="Nhập tên workflow"
          maxLength={100}
        />
        <FormInput
          label="Sự kiện kích hoạt"
          value={trigger}
          onChangeText={setTrigger}
          placeholder="Ví dụ: Khi Lead mới được tạo"
          maxLength={120}
        />
        <FormInput
          label="Mô tả hành động"
          value={detail}
          onChangeText={setDetail}
          placeholder="Mô tả hành động của workflow"
          multiline
          maxLength={200}
        />
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: active }}
          onPress={() => setActive((current) => !current)}
          style={styles.statusRow}
        >
          <View style={styles.statusCopy}>
            <Text style={styles.statusTitle}>Trạng thái</Text>
            <Text style={styles.statusDescription}>{active ? 'Workflow đang bật' : 'Workflow đang tạm dừng'}</Text>
          </View>
          <View style={[styles.toggle, active && styles.toggleOn]}>
            <View style={[styles.knob, active && styles.knobOn]} />
          </View>
        </Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md, paddingBottom: spacing.sm },
  notice: { color: colors.inkSoft, fontSize: 11, lineHeight: 16 },
  statusRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  statusCopy: { gap: 2 },
  statusTitle: { color: colors.ink, fontSize: font.small, fontWeight: '700' },
  statusDescription: { color: colors.inkSoft, fontSize: 11 },
  toggle: { width: 42, height: 24, justifyContent: 'center', padding: 3, borderRadius: 12, backgroundColor: colors.line },
  toggleOn: { backgroundColor: colors.primary },
  knob: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.surface },
  knobOn: { alignSelf: 'flex-end' },
  error: { color: colors.danger, fontSize: 12 },
  button: { flex: 1, paddingHorizontal: spacing.md },
});
