import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import { AppButton } from './AppButton';
import { BottomSheet } from './BottomSheet';
import { FieldFrame } from './FieldFrame';
import type { Option } from '../../types/common';

export type { Option } from '../../types/common';

type Common = { label?: string; required?: boolean; error?: string; placeholder?: string; options: Option[] };
type Single = Common & { multiple?: false; value: string | null; onChange: (v: string | null) => void };
type Multi = Common & { multiple: true; value: string[]; onChange: (v: string[]) => void };

export function SelectField(props: Single | Multi) {
  const { label, required, error, placeholder = 'Chọn…', options } = props;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);

  const selected: string[] = props.multiple ? props.value : props.value ? [props.value] : [];
  const text = selected.length
    ? options.filter((o) => selected.includes(o.value)).map((o) => o.label).join(', ')
    : '';

  const openSheet = () => {
    setDraft(selected);
    setOpen(true);
  };

  const pick = (value: string) => {
    if (props.multiple) {
      setDraft((d) => (d.includes(value) ? d.filter((x) => x !== value) : [...d, value]));
    } else {
      props.onChange(value);
      setOpen(false);
    }
  };

  const current = props.multiple ? draft : selected;

  return (
    <FieldFrame label={label} required={required} error={error}>
      <Pressable
        accessibilityRole="button"
        onPress={openSheet}
        style={[styles.box, !!error && { borderColor: colors.danger }]}
      >
        <Text numberOfLines={1} style={[styles.value, !text && { color: colors.inkSoft }]}>
          {text || placeholder}
        </Text>
        <Text style={styles.caret}>▾</Text>
      </Pressable>

      <BottomSheet
        visible={open}
        onClose={() => setOpen(false)}
        title={label}
        actions={
          props.multiple ? (
            <>
              <AppButton title="Bỏ chọn" variant="secondary" style={{ flex: 1 }} onPress={() => setDraft([])} />
              <AppButton
                title="Xong"
                style={{ flex: 1 }}
                onPress={() => {
                  props.onChange(draft);
                  setOpen(false);
                }}
              />
            </>
          ) : undefined
        }
      >
        {options.map((o) => {
          const on = current.includes(o.value);
          return (
            <Pressable key={o.value} onPress={() => pick(o.value)} style={styles.row} accessibilityRole="button">
              <Text style={[styles.rowText, on && { color: colors.primary, fontWeight: '700' }]}>{o.label}</Text>
              <View style={[styles.mark, props.multiple && { borderRadius: 4 }, on && styles.markOn]}>
                {on ? <Text style={styles.tick}>✓</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </BottomSheet>
    </FieldFrame>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  value: { flex: 1, fontSize: font.body, color: colors.ink },
  caret: { color: colors.inkSoft, marginLeft: spacing.sm },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  rowText: { fontSize: font.body, color: colors.ink },
  mark: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  markOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: '#fff', fontSize: 13, fontWeight: '700' },
});
