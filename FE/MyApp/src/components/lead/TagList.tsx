import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, tones } from '../../theme';

type Props = {
  tags: string[];
  max?: number; // quá số này thì gộp thành "+n"
  onPressTag?: (tag: string) => void;
  onRemoveTag?: (tag: string) => void;
};

export function TagList({ tags, max, onPressTag, onRemoveTag }: Props) {
  if (!tags.length) return null;
  const shown = max ? tags.slice(0, max) : tags;
  const rest = tags.length - shown.length;
  const t = tones.primary;

  return (
    <View style={styles.wrap}>
      {shown.map((tag) => (
        <Pressable
          key={tag}
          disabled={!onPressTag}
          onPress={() => onPressTag?.(tag)}
          style={[styles.chip, { backgroundColor: t.bg, borderColor: t.border }]}
        >
          <Text style={[styles.text, { color: t.fg }]}>{tag}</Text>
          {onRemoveTag ? (
            <Pressable onPress={() => onRemoveTag(tag)} hitSlop={8} accessibilityLabel={`Bỏ nhãn ${tag}`}>
              <Text style={[styles.text, { color: t.fg, marginLeft: 6 }]}>×</Text>
            </Pressable>
          ) : null}
        </Pressable>
      ))}
      {rest > 0 ? (
        <View style={[styles.chip, { backgroundColor: tones.neutral.bg, borderColor: tones.neutral.border }]}>
          <Text style={[styles.text, { color: tones.neutral.fg }]}>+{rest}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs + 2 },
  chip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: 2 },
  text: { fontSize: 12, fontWeight: '600' },
});
