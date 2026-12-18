import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
  loading?: boolean;
  onSubmit?: () => void;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Tìm kiếm…',
  accessibilityLabel = 'Tìm kiếm',
  loading,
  onSubmit,
}: Props) {
  return (
    <View style={styles.box}>
      <Text style={styles.glass}>⌕</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        accessibilityLabel={accessibilityLabel}
        placeholderTextColor={colors.inkSoft}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        autoCorrect={false}
        style={styles.input}
      />
      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : value.length > 0 ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Xóa nội dung tìm kiếm">
          <Text style={styles.clear}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.lg,
  },
  glass: { fontSize: 18, color: colors.inkSoft, marginRight: spacing.sm },
  input: { flex: 1, fontSize: font.body, color: colors.ink, paddingVertical: 0 },
  clear: { fontSize: 22, color: colors.inkSoft, lineHeight: 24 },
});
