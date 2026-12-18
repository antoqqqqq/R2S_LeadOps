import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export type LeadImportMethod = 'manual' | 'csv';

type Props = {
  value: LeadImportMethod;
  onChange: (method: LeadImportMethod) => void;
};

const METHODS: { key: LeadImportMethod; glyph: string; title: string; description: string }[] = [
  { key: 'manual', glyph: '＋', title: 'Thêm thủ công', description: 'Nhập thông tin từng Lead · 1 Lead / lần' },
  { key: 'csv', glyph: '▦', title: 'Nhập từ tệp', description: 'Tải CSV và ánh xạ cột · Nhiều Lead / lần' },
];

export function ImportMethodSelector({ value, onChange }: Props) {
  return (
    <View style={styles.list}>
      {METHODS.map((method) => {
        const selected = value === method.key;
        return (
          <Pressable
            key={method.key}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(method.key)}
            style={[styles.option, selected && styles.selected]}
          >
            <View style={[styles.icon, selected && styles.selectedIcon]}>
              <Text style={[styles.glyph, selected && styles.selectedGlyph]}>{method.glyph}</Text>
            </View>
            <View style={styles.copy}>
              <Text style={styles.title}>{method.title}</Text>
              <Text style={styles.description}>{method.description}</Text>
            </View>
            <View style={[styles.radio, selected && styles.radioSelected]}>
              {selected ? <View style={styles.dot} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface },
  selected: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.canvas },
  selectedIcon: { backgroundColor: colors.surface },
  glyph: { color: colors.inkSoft, fontSize: 22, fontWeight: '700' },
  selectedGlyph: { color: colors.primary },
  copy: { flex: 1, gap: 3 },
  title: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  description: { color: colors.inkSoft, fontSize: font.small, lineHeight: 18 },
  radio: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.line, borderRadius: 11 },
  radioSelected: { borderColor: colors.primary },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
});
