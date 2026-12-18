import { StyleSheet, Switch, Text, View } from 'react-native';
import { colors, font, spacing } from '../../theme';
import { DateTimeField } from '../common/DateTimeField';
import { FormInput } from '../common/FormInput';
import { SelectField } from '../common/SelectField';
import { formatDate } from './dateUtils';
import { TagList } from './TagList';
import type { CustomFieldDef, CustomFieldValues } from '../../types/lead';

type Props = {
  fields: CustomFieldDef[];
  values: CustomFieldValues;
  mode?: 'view' | 'edit';
  onChange?: (key: string, value: unknown) => void;
  errors?: Record<string, string>;
};

/** Trả về { key: thông báo lỗi } cho các trường bắt buộc còn trống. */
export function validateCustomFields(fields: CustomFieldDef[], values: CustomFieldValues) {
  const errors: Record<string, string> = {};
  for (const f of fields) {
    if (!f.required) continue;
    const v = values[f.key];
    const empty = v == null || v === '' || (Array.isArray(v) && v.length === 0);
    if (empty && f.type !== 'boolean') errors[f.key] = `Nhập ${f.label.toLowerCase()}`;
  }
  return errors;
}

export function CustomFieldsRenderer({ fields, values, mode = 'view', onChange, errors }: Props) {
  if (mode === 'view') {
    return (
      <View>
        {fields.map((f) => (
          <View key={f.key} style={styles.viewRow}>
            <Text style={styles.viewLabel}>{f.label}</Text>
            <ViewValue field={f} value={values[f.key]} />
          </View>
        ))}
      </View>
    );
  }

  return (
    <View>
      {fields.map((f) => {
        const v = values[f.key];
        const error = errors?.[f.key];
        const set = (x: unknown) => onChange?.(f.key, x);
        switch (f.type) {
          case 'number':
            return (
              <FormInput key={f.key} label={f.label} required={f.required} error={error}
                keyboardType="numeric" value={v == null ? '' : String(v)} onChangeText={set} />
            );
          case 'date':
            return (
              <DateTimeField key={f.key} label={f.label} required={f.required} error={error}
                mode="date" value={v instanceof Date ? v : null} onChange={set} />
            );
          case 'select':
            return (
              <SelectField key={f.key} label={f.label} required={f.required} error={error}
                options={f.options ?? []} value={typeof v === 'string' ? v : null} onChange={set} />
            );
          case 'multiselect':
            return (
              <SelectField key={f.key} label={f.label} required={f.required} error={error} multiple
                options={f.options ?? []} value={Array.isArray(v) ? (v as string[]) : []} onChange={set} />
            );
          case 'boolean':
            return (
              <View key={f.key} style={styles.switchRow}>
                <Text style={styles.switchLabel}>{f.label}</Text>
                <Switch value={!!v} onValueChange={set}
                  trackColor={{ true: colors.primary, false: colors.disabled }} thumbColor="#fff" />
              </View>
            );
          default:
            return (
              <FormInput key={f.key} label={f.label} required={f.required} error={error}
                value={typeof v === 'string' ? v : ''} onChangeText={set} />
            );
        }
      })}
    </View>
  );
}

function ViewValue({ field, value }: { field: CustomFieldDef; value: unknown }) {
  const empty = value == null || value === '' || (Array.isArray(value) && value.length === 0);
  if (empty && field.type !== 'boolean') return <Text style={styles.viewValueEmpty}>—</Text>;

  const labelOf = (v: string) => field.options?.find((o) => o.value === v)?.label ?? v;

  switch (field.type) {
    case 'boolean':
      return <Text style={styles.viewValue}>{value ? 'Có' : 'Không'}</Text>;
    case 'date':
      return <Text style={styles.viewValue}>{value instanceof Date ? formatDate(value) : String(value)}</Text>;
    case 'select':
      return <Text style={styles.viewValue}>{labelOf(String(value))}</Text>;
    case 'multiselect':
      return <TagList tags={(value as string[]).map(labelOf)} />;
    default:
      return <Text style={styles.viewValue}>{String(value)}</Text>;
  }
}

const styles = StyleSheet.create({
  viewRow: { paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line, gap: 4 },
  viewLabel: { fontSize: font.small, color: colors.inkSoft },
  viewValue: { fontSize: font.body, color: colors.ink, fontWeight: '500' },
  viewValueEmpty: { fontSize: font.body, color: colors.disabled },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg, minHeight: 48 },
  switchLabel: { fontSize: font.label, fontWeight: '600', color: colors.ink },
});
