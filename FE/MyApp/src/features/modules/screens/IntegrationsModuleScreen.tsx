import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../../components/common/AppButton';
import { BottomSheet } from '../../../components/common/BottomSheet';
import { FeedbackBanner, useToast } from '../../../components/common/Feedback';
import { FormInput } from '../../../components/common/FormInput';
import { ModuleMetricGrid } from '../../../components/modules/ModuleMetricGrid';
import { useDemoAccount } from '../../../hooks/useDemoAccount';
import { getIntegrationConfigs, updateIntegrationConfig } from '../../../services/integrationService';
import type { ApiIntegrationConfig } from '../../../types/api';
import { colors, font, radius, spacing } from '../../../theme';

const DEFAULT_CHANNELS = [
  { channel: 'FACEBOOK', title: 'Facebook Lead Ads', detail: 'Nhận Lead từ biểu mẫu quảng cáo' },
  { channel: 'WEBSITE', title: 'Website / Landing Page', detail: 'Đồng bộ Lead từ biểu mẫu đăng ký' },
  { channel: 'ZALO', title: 'Zalo OA', detail: 'Kênh tư vấn và cập nhật trạng thái' },
];

export function IntegrationsModuleScreen() {
  const account = useDemoAccount();
  const { show } = useToast();
  const [configs, setConfigs] = useState<ApiIntegrationConfig[]>([]);
  const [selected, setSelected] = useState<ApiIntegrationConfig | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [credential, setCredential] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [loading, setLoading] = useState(account.role === 'Admin');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const options = useMemo(() => {
    const storedChannels = configs.map((config) => ({
      channel: config.channel,
      title: config.channel,
      detail: 'Cấu hình webhook',
    }));
    return [...DEFAULT_CHANNELS, ...storedChannels.filter((stored) =>
      !DEFAULT_CHANNELS.some((item) => item.channel === stored.channel))];
  }, [configs]);

  useEffect(() => {
    if (account.role !== 'Admin') return;
    getIntegrationConfigs()
      .then(setConfigs)
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Không thể tải cấu hình tích hợp.'))
      .finally(() => setLoading(false));
  }, [account.role]);

  const openConfig = (channel: string) => {
    const config = configs.find((item) => item.channel === channel) ?? {
      channel,
      enabled: false,
      hasCredential: false,
      hasWebhookSecret: false,
    };
    setSelected(config);
    setEnabled(config.enabled);
    setCredential('');
    setWebhookSecret('');
  };

  const save = async () => {
    if (!selected || submitting) return;
    if (enabled && !selected.hasWebhookSecret && !webhookSecret.trim()) {
      setError('Cần nhập Webhook secret trước khi bật tích hợp.');
      return;
    }
    setSubmitting(true);
    try {
      const updated = await updateIntegrationConfig(selected.channel, {
        enabled,
        credential: credential.trim() || undefined,
        webhookSecret: webhookSecret.trim() || undefined,
      });
      setConfigs((current) => [...current.filter((item) => item.channel !== updated.channel), updated]);
      setSelected(null);
      setError('');
      show({ type: 'success', message: 'Cấu hình tích hợp đã được lưu an toàn.' });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể lưu cấu hình tích hợp.');
    } finally {
      setSubmitting(false);
    }
  };

  if (account.role !== 'Admin') {
    return <FeedbackBanner type="warning" message="Chỉ quản trị viên mới có quyền cấu hình tích hợp." />;
  }

  const connectedCount = configs.filter((config) => config.enabled).length;
  return (
    <View style={styles.content}>
      <ModuleMetricGrid items={[
        { label: 'Kênh cấu hình', value: options.length },
        { label: 'Đang bật', value: connectedCount },
      ]} />
      <FeedbackBanner message="Thông tin xác thực được mã hóa ở backend và không được trả lại trong API." />
      {error ? <FeedbackBanner type="error" message={error} /> : null}
      {loading ? <Text style={styles.empty}>Đang tải cấu hình…</Text> : options.map((item) => {
        const config = configs.find((entry) => entry.channel === item.channel);
        const isEnabled = config?.enabled ?? false;
        return (
          <View key={item.channel} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardCopy}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.detail}>{item.detail}</Text>
              </View>
              <Text style={[styles.status, isEnabled && styles.statusEnabled]}>{isEnabled ? 'Đang bật' : 'Tắt'}</Text>
            </View>
            <Text style={styles.detail}>
              Credential: {config?.hasCredential ? 'Đã lưu' : 'Chưa cấu hình'} · Webhook secret: {config?.hasWebhookSecret ? 'Đã lưu' : 'Chưa cấu hình'}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => openConfig(item.channel)} style={styles.action}>
              <Text style={styles.actionText}>Cấu hình</Text>
            </Pressable>
          </View>
        );
      })}
      <BottomSheet
        visible={selected !== null}
        onClose={() => setSelected(null)}
        title={`Cấu hình ${selected?.channel ?? ''}`}
        actions={<AppButton title="Lưu cấu hình" onPress={save} loading={submitting} disabled={submitting} fullWidth />}
      >
        <View style={styles.form}>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: enabled }}
            onPress={() => setEnabled((value) => !value)}
            style={styles.toggle}
          >
            <Text style={styles.detail}>Bật nhận dữ liệu webhook</Text>
            <Text style={styles.actionText}>{enabled ? 'Đang bật' : 'Đang tắt'}</Text>
          </Pressable>
          <FormInput
            label={`Credential${selected?.hasCredential ? ' (đã có, để trống nếu giữ nguyên)' : ''}`}
            value={credential}
            onChangeText={setCredential}
            secureTextEntry
            autoCapitalize="none"
            maxLength={1000}
          />
          <FormInput
            label={`Webhook secret${selected?.hasWebhookSecret ? ' (đã có, để trống nếu giữ nguyên)' : ''}`}
            value={webhookSecret}
            onChangeText={setWebhookSecret}
            secureTextEntry
            autoCapitalize="none"
            maxLength={1000}
          />
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  empty: { color: colors.inkSoft, fontSize: font.small, paddingVertical: spacing.md },
  card: { padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  cardCopy: { flex: 1, gap: 3 },
  title: { color: colors.ink, fontSize: font.small, fontWeight: '800' },
  detail: { color: colors.inkSoft, fontSize: 12, lineHeight: 18 },
  status: { color: colors.inkSoft, fontSize: 11, fontWeight: '700' },
  statusEnabled: { color: '#166534' },
  action: { alignSelf: 'flex-start', paddingVertical: spacing.xs },
  actionText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  form: { gap: spacing.md },
  toggle: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
