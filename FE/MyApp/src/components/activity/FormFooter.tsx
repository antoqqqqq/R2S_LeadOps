import { StyleSheet, View } from 'react-native';
import { spacing } from '../../theme';
import { AppButton } from '../common/AppButton';

type Props = {
  loading?: boolean;
  onCancel: () => void;
  onSubmit: () => void;
};

export function FormFooter({ loading, onCancel, onSubmit }: Props) {
  return (
    <View style={styles.row}>
      <AppButton title="Hủy" variant="secondary" disabled={loading} style={styles.cancel} onPress={onCancel} />
      <AppButton title="Lưu hoạt động" loading={loading} style={styles.submit} onPress={onSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  cancel: { flex: 1 },
  submit: { flex: 2 },
});
