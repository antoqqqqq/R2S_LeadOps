import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../../components/common/AppButton';
import { FeedbackBanner, useToast } from '../../../components/common/Feedback';
import { FormInput } from '../../../components/common/FormInput';
import { ModuleMetricGrid } from '../../../components/modules/ModuleMetricGrid';
import { getLeadScoreRules, updateLeadScoreRules } from '../../../services/leadScoreRuleService';
import type { ApiLeadScoreRule, ApiLeadScoreRuleUpdateRequest } from '../../../types/api';
import { colors, font, spacing } from '../../../theme';

export function OrganizationSettingsModuleScreen() {
  const { show } = useToast();
  const [rules, setRules] = useState<ApiLeadScoreRule[]>([]);
  const [scoreValues, setScoreValues] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getLeadScoreRules()
      .then((response) => {
        setRules(response);
        setScoreValues(Object.fromEntries(response.map((rule) => [rule.id, String(rule.scoreChange)])));
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Không thể tải quy tắc chấm điểm.'))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    const values = rules.map((rule) => ({
      id: rule.id,
      ruleCode: rule.ruleCode,
      scoreChange: Number(scoreValues[rule.id]),
      fixedStage: rule.fixedStage,
    }));
    if (values.some((rule) => !Number.isInteger(rule.scoreChange))) {
      setError('Điểm cộng/trừ cần là số nguyên.');
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      const request: ApiLeadScoreRuleUpdateRequest = { rules: values };
      const updated = await updateLeadScoreRules(request);
      setRules(updated);
      setScoreValues(Object.fromEntries(updated.map((rule) => [rule.id, String(rule.scoreChange)])));
      setError('');
      show({ type: 'success', message: 'Quy tắc chấm điểm đã được lưu.' });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể lưu quy tắc chấm điểm.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.content}>
      <ModuleMetricGrid items={[
        { label: 'Quy tắc hoạt động', value: rules.length },
        { label: 'Tổng điểm thay đổi', value: rules.reduce((sum, rule) => sum + rule.scoreChange, 0) },
      ]} />
      <FeedbackBanner message="Điểm số được áp dụng cho hoạt động Lead; thiết lập phân công chưa có API lưu cấu hình." />
      {error ? <FeedbackBanner type="error" message={error} /> : null}
      {loading ? <Text style={styles.empty}>Đang tải quy tắc…</Text> : rules.map((rule) => (
        <View key={rule.id} style={styles.rule}>
          <Text style={styles.ruleTitle}>{rule.description}</Text>
          <Text style={styles.ruleCode}>{rule.ruleCode}{rule.fixedStage ? ` · Chuyển trạng thái ${rule.fixedStage}` : ''}</Text>
          <FormInput
            label="Điểm cộng/trừ"
            value={scoreValues[rule.id] ?? ''}
            onChangeText={(value) => setScoreValues((current) => ({ ...current, [rule.id]: value }))}
            keyboardType="numbers-and-punctuation"
          />
        </View>
      ))}
      {!loading && !rules.length ? <Text style={styles.empty}>Không có quy tắc chấm điểm đang hoạt động.</Text> : null}
      <AppButton title="Lưu quy tắc" onPress={save} loading={submitting} disabled={loading || submitting || !rules.length} fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  rule: { padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.surface },
  ruleTitle: { color: colors.ink, fontSize: font.small, fontWeight: '800' },
  ruleCode: { color: colors.inkSoft, fontSize: 12 },
  empty: { color: colors.inkSoft, fontSize: font.small, paddingVertical: spacing.md },
});
