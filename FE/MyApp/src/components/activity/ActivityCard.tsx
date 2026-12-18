import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, font, radius, spacing, tones } from '../../theme';
import { formatDate, formatTime } from '../lead/dateUtils';
import { StageBadge } from '../lead/StageBadge';
import type { ActivityRecord } from '../../types/activity';

type Props = {
  activity: ActivityRecord;
  onSaveResult: (id: string, result: string) => void;
  onPress: () => void;
};

export function ActivityCard({ activity, onSaveResult, onPress }: Props) {
  const [isRecording, setIsRecording] = useState(false);
  const [result, setResult] = useState('');
  const date = `${formatDate(activity.at)} · ${formatTime(activity.at)}`;

  const save = () => {
    if (!result.trim()) return;
    onSaveResult(activity.id, result.trim());
    setResult('');
    setIsRecording(false);
  };

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Xem chi tiết hoạt động: ${activity.title}`}
        style={styles.top}
      >
        <View style={styles.icon}><Text style={styles.iconText}>◷</Text></View>
        <View style={styles.main}>
          <Text style={styles.title}>{activity.title}</Text>
          <View style={styles.contactRow}>
            <Text style={styles.contact} numberOfLines={1}>
              {activity.contactName} · {activity.contactType}
            </Text>
            {activity.stage ? <StageBadge stage={activity.stage} label={activity.stage.toUpperCase()} size="sm" /> : null}
          </View>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <View style={styles.details}>
        <Text style={styles.detail}>{date} · {activity.ownerName}</Text>
        <Text style={styles.note}>{activity.note}</Text>
      </View>

      {activity.completed ? (
        <View style={styles.completed}>
          <Text style={styles.completedText}>✓ Đã ghi nhận</Text>
          {activity.resultNote ? <Text style={styles.result}>{activity.resultNote}</Text> : null}
        </View>
      ) : isRecording ? (
        <View style={styles.form}>
          <TextInput
            value={result}
            onChangeText={setResult}
            placeholder="Kết quả cuộc gọi, phản hồi hoặc ghi chú"
            placeholderTextColor={colors.inkSoft}
            multiline
            textAlignVertical="top"
            style={styles.input}
            accessibilityLabel="Kết quả hoạt động"
          />
          <View style={styles.formActions}>
            <Pressable onPress={() => setIsRecording(false)} style={styles.cancelButton}>
              <Text style={styles.cancelText}>Hủy</Text>
            </Pressable>
            <Pressable
              onPress={save}
              disabled={!result.trim()}
              style={[styles.saveButton, !result.trim() && styles.disabled]}
            >
              <Text style={styles.saveText}>Lưu kết quả</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <View style={styles.actions}>
        <Pressable onPress={onPress} accessibilityRole="button" style={styles.detailsButton}>
          <Text style={styles.detailsText}>Chi tiết</Text>
        </Pressable>
        {!activity.completed && !isRecording ? (
          <Pressable onPress={() => setIsRecording(true)} accessibilityRole="button" style={styles.recordButton}>
            <Text style={styles.recordText}>＋  Ghi nhận hoạt động</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  top: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  icon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 19, backgroundColor: colors.primaryTint },
  iconText: { color: colors.primary, fontSize: 20, fontWeight: '700' },
  main: { flex: 1, gap: spacing.xs },
  title: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  contactRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs },
  contact: { color: colors.inkSoft, fontSize: font.small },
  details: { marginLeft: 50, marginTop: spacing.sm, gap: spacing.xs },
  detail: { color: colors.inkSoft, fontSize: font.small },
  note: { color: colors.ink, fontSize: font.small, lineHeight: 20 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md, marginLeft: 50 },
  detailsButton: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.canvas,
  },
  detailsText: { color: colors.inkSoft, fontSize: font.small, fontWeight: '700' },
  chevron: { color: colors.inkSoft, fontSize: 24, marginTop: -4 },
  recordButton: {
    paddingHorizontal: spacing.md,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.primaryTint,
  },
  recordText: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  form: { marginTop: spacing.md, marginLeft: 50, gap: spacing.sm },
  input: {
    minHeight: 76,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    color: colors.ink,
    fontSize: font.small,
    backgroundColor: colors.canvas,
  },
  formActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  cancelButton: { minHeight: 36, paddingHorizontal: spacing.md, justifyContent: 'center' },
  cancelText: { color: colors.inkSoft, fontSize: font.small, fontWeight: '600' },
  saveButton: { minHeight: 36, paddingHorizontal: spacing.md, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.primary },
  disabled: { backgroundColor: colors.disabled },
  saveText: { color: colors.surface, fontSize: font.small, fontWeight: '700' },
  completed: { marginTop: spacing.md, marginLeft: 50, padding: spacing.sm, borderRadius: radius.sm, backgroundColor: tones.success.bg },
  completedText: { color: tones.success.fg, fontSize: font.small, fontWeight: '700' },
  result: { color: tones.success.fg, fontSize: font.small, marginTop: spacing.xs },
});
