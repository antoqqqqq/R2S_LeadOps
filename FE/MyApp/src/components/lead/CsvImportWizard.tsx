import { useMemo, useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import { File as ExpoFile } from 'expo-file-system';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../common/AppButton';
import { FeedbackBanner } from '../common/Feedback';
import { SelectField } from '../common/SelectField';
import {
  buildImportCsv,
  CSV_FIELDS,
  EMPTY_CSV_MAPPING,
  parseCsv,
  previewLeadCsv,
  suggestCsvMapping,
  validateCsvRows,
  type CsvColumnMapping,
  type ParsedCsv,
} from '../../services/leadCsvService';
import type { ApiCourse, ApiLeadImportPreview } from '../../types/api';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  courses: ApiCourse[];
  onImport: (importId: string) => void | Promise<void>;
  onCancel: () => void;
  loading?: boolean;
};

const STEPS = ['Tệp CSV', 'Ánh xạ cột', 'Kiểm tra', 'Xác nhận'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export function CsvImportWizard({ courses, onImport, onCancel, loading = false }: Props) {
  const [step, setStep] = useState(0);
  const [csv, setCsv] = useState<ParsedCsv | null>(null);
  const [mapping, setMapping] = useState<CsvColumnMapping>(EMPTY_CSV_MAPPING);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [serverPreview, setServerPreview] = useState<ApiLeadImportPreview | null>(null);
  const rows = useMemo(() => csv ? validateCsvRows(csv, mapping, courses) : [], [csv, courses, mapping]);
  const validRows = rows.filter((row) => !row.error);

  const chooseFile = async () => {
    setError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'application/vnd.ms-excel'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset.name.toLowerCase().endsWith('.csv')) {
        setError('Vui lòng chọn tệp có đuôi .csv.');
        return;
      }
      if (asset.size !== undefined && asset.size > MAX_FILE_SIZE) {
        setError('Tệp CSV tối đa 5 MB.');
        return;
      }
      const content = asset.file
        ? await asset.file.text()
        : await new ExpoFile(asset.uri).text();
      const parsed = parseCsv(content);
      setCsv(parsed);
      setMapping(suggestCsvMapping(parsed.headers));
      setServerPreview(null);
      setFileName(asset.name);
      setStep(1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể đọc tệp CSV.');
    }
  };

  const updateMapping = (key: keyof CsvColumnMapping, value: string | null) => {
    setMapping((current) => ({ ...current, [key]: value ?? '' }));
  };

  const requestPreview = async () => {
    if (!csv || !mapping.fullName || !mapping.phone || !mapping.courseId) {
      setError('Cần ánh xạ cột Họ và tên, Số điện thoại và Mã khóa học.');
      return;
    }
    setError('');
    try {
      const response = await previewLeadCsv(buildImportCsv(csv, mapping), fileName);
      setServerPreview(response);
      setStep(3);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Backend không thể xem trước tệp CSV.');
    }
  };

  const importRows = async () => {
    if (!serverPreview?.importId || serverPreview.validRows === 0) {
      setError('Không có dòng hợp lệ để nhập.');
      return;
    }
    setError('');
    try {
      await onImport(serverPreview.importId);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể xác nhận nhập CSV.');
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.steps}>
        {STEPS.map((label, index) => (
          <View key={label} style={styles.stepItem}>
            <View style={[styles.stepNumber, index <= step && styles.stepActive]}>
              <Text style={[styles.stepNumberText, index <= step && styles.stepNumberTextActive]}>
                {index < step ? '✓' : index + 1}
              </Text>
            </View>
            <Text style={[styles.stepLabel, index === step && styles.stepLabelActive]}>{label}</Text>
          </View>
        ))}
      </View>

      <FeedbackBanner message="Backend sẽ kiểm tra dữ liệu trước khi lưu các Lead hợp lệ." />
      {error ? <FeedbackBanner type="error" message={error} /> : null}

      {step === 0 ? (
        <View style={styles.panel}>
          <Text style={styles.heading}>Chọn tệp CSV</Text>
          <Text style={styles.body}>Chọn tệp UTF-8 không quá 5 MB. Bạn có thể ánh xạ các cột trước khi kiểm tra trên backend.</Text>
          <AppButton title="Chọn tệp CSV" onPress={chooseFile} disabled={loading} fullWidth />
          <AppButton title="Hủy" variant="secondary" onPress={onCancel} disabled={loading} fullWidth />
        </View>
      ) : null}

      {step === 1 && csv ? (
        <View style={styles.panel}>
          <Text style={styles.heading}>Ánh xạ cột</Text>
          <Text style={styles.body}>{fileName} · {csv.rows.length} dòng dữ liệu</Text>
          {CSV_FIELDS.map((field) => (
            <SelectField
              key={field.key}
              label={field.label}
              required={field.required}
              value={mapping[field.key] || null}
              onChange={(value) => updateMapping(field.key, value)}
              placeholder="Không ánh xạ"
              options={[
                { value: '', label: 'Không ánh xạ' },
                ...csv.headers.map((header) => ({ value: header, label: header })),
              ]}
            />
          ))}
          <View style={styles.footer}>
            <AppButton title="Quay lại" variant="secondary" style={styles.button} onPress={() => setStep(0)} disabled={loading} />
            <AppButton title="Kiểm tra dữ liệu" style={styles.button} onPress={() => setStep(2)} disabled={loading} />
          </View>
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.panel}>
          <Text style={styles.heading}>Kiểm tra dữ liệu</Text>
          <Text style={styles.body}>
            {validRows.length} dòng có thể hợp lệ · {rows.length - validRows.length} dòng cần kiểm tra
          </Text>
          {!mapping.fullName || !mapping.phone || !mapping.courseId ? (
            <FeedbackBanner type="error" message="Ánh xạ Họ và tên, Số điện thoại và Mã khóa học để tiếp tục." />
          ) : null}
          <View style={styles.preview}>
            {rows.slice(0, 10).map((row) => (
              <View key={row.rowNumber} style={styles.previewRow}>
                <View style={styles.previewCopy}>
                  <Text style={styles.previewTitle}>Dòng {row.rowNumber} · {row.values.fullName || 'Chưa có tên'}</Text>
                  <Text style={styles.previewBody}>{row.values.phone || 'Chưa có số điện thoại'}</Text>
                  {row.error ? <Text style={styles.rowError}>{row.error}</Text> : <Text style={styles.rowValid}>Sẵn sàng nhập</Text>}
                </View>
              </View>
            ))}
            {rows.length > 10 ? <Text style={styles.body}>Còn {rows.length - 10} dòng không hiển thị trong phần xem trước.</Text> : null}
          </View>
          {rows.length - validRows.length > 0 ? (
            <FeedbackBanner type="warning" message="Dòng lỗi hoặc trùng lặp sẽ được bỏ qua; các dòng hợp lệ vẫn có thể nhập." />
          ) : null}
          <View style={styles.footer}>
            <AppButton title="Quay lại ánh xạ" variant="secondary" style={styles.button} onPress={() => setStep(1)} disabled={loading} />
            <AppButton title="Kiểm tra trên backend" style={styles.button} disabled={!mapping.fullName || !mapping.phone || !mapping.courseId || loading} onPress={requestPreview} loading={loading} />
          </View>
        </View>
      ) : null}

      {step === 3 ? (
        <View style={styles.panel}>
          <Text style={styles.heading}>Xác nhận nhập</Text>
          <Text style={styles.body}>
            {serverPreview?.validRows ?? 0} dòng hợp lệ · {serverPreview?.skippedRows ?? 0} dòng bị bỏ qua · {fileName}
          </Text>
          {serverPreview?.rows.slice(0, 10).map((row) => (
            <Text key={row.rowNumber} style={row.status === 'VALID' ? styles.rowValid : styles.rowError}>
              Dòng {row.rowNumber}: {row.status === 'VALID' ? 'Sẵn sàng nhập' : row.reason ?? 'Không hợp lệ'}
            </Text>
          ))}
          {serverPreview && serverPreview.rows.length > 10 ? (
            <Text style={styles.body}>Còn {serverPreview.rows.length - 10} dòng không hiển thị.</Text>
          ) : null}
          <FeedbackBanner type="info" message="Chỉ các dòng backend đánh dấu hợp lệ mới được lưu." />
          <View style={styles.footer}>
            <AppButton title="Sửa ánh xạ" variant="secondary" style={styles.button} onPress={() => { setServerPreview(null); setStep(1); }} disabled={loading} />
            <AppButton title={`Lưu ${serverPreview?.validRows ?? 0} Lead`} style={styles.button} onPress={importRows} loading={loading} disabled={!serverPreview?.validRows || loading} />
          </View>
        </View>
      ) : null}

      {csv ? (
        <Pressable onPress={onCancel} disabled={loading} accessibilityRole="button" style={styles.cancelLink}>
          <Text style={styles.cancelText}>Hủy nhập</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md },
  steps: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.xs },
  stepItem: { flex: 1, alignItems: 'center', gap: spacing.xs },
  stepNumber: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.canvas },
  stepActive: { backgroundColor: colors.primary },
  stepNumberText: { color: colors.inkSoft, fontSize: 12, fontWeight: '700' },
  stepNumberTextActive: { color: '#fff' },
  stepLabel: { color: colors.inkSoft, fontSize: 10, textAlign: 'center' },
  stepLabelActive: { color: colors.primary, fontWeight: '700' },
  panel: { gap: spacing.md, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
  heading: { color: colors.ink, fontSize: font.title, fontWeight: '800' },
  body: { color: colors.inkSoft, fontSize: font.small, lineHeight: 19 },
  footer: { flexDirection: 'row', gap: spacing.sm },
  button: { flex: 1, paddingHorizontal: spacing.sm },
  preview: { gap: spacing.xs },
  previewRow: { paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  previewCopy: { gap: 3 },
  previewTitle: { color: colors.ink, fontSize: font.small, fontWeight: '700' },
  previewBody: { color: colors.inkSoft, fontSize: 12 },
  rowError: { color: colors.danger, fontSize: 12 },
  rowValid: { color: '#166534', fontSize: 12 },
  cancelLink: { alignSelf: 'center', padding: spacing.sm },
  cancelText: { color: colors.inkSoft, fontSize: font.small, textDecorationLine: 'underline' },
});
