import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  loaded: number;
  total: number;
  page: number;
  sortLabel: string;
  onLoadMore: () => void;
};

export function ListPagination({ loaded, total, page, sortLabel, onLoadMore }: Props) {
  const hasMore = loaded < total;
  return (
    <View style={styles.root}>
      <Text style={styles.summary}>Đã tải {loaded} / {total} · Trang {page} · {sortLabel}</Text>
      {hasMore ? (
        <Pressable onPress={onLoadMore} accessibilityRole="button" style={styles.button}>
          <Text style={styles.buttonText}>Tải thêm</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  summary: { color: colors.inkSoft, fontSize: font.small, textAlign: 'center' },
  button: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryTint,
  },
  buttonText: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
});
