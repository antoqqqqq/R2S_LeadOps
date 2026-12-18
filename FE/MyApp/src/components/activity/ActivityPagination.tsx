import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  loaded: number;
  total: number;
  refreshing: boolean;
  onLoadMore: () => void;
};

export function ActivityPagination({ loaded, total, refreshing, onLoadMore }: Props) {
  return (
    <View style={styles.root}>
      <Text style={styles.summary}>
        Đã tải {loaded} / {total} hoạt động · {refreshing ? 'Đang làm mới…' : 'Kéo xuống để làm mới'}
      </Text>
      {loaded < total ? (
        <Pressable onPress={onLoadMore} accessibilityRole="button" style={styles.button}>
          <Text style={styles.buttonText}>Tải thêm hoạt động</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  summary: { color: colors.inkSoft, fontSize: font.small, textAlign: 'center' },
  button: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryTint,
  },
  buttonText: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
});
