import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../common/AppButton';
import { colors, font, spacing } from '../../theme';

type Props = {
  leadName: string;
  onPress: () => void;
};

export function RelatedLeadButton({ leadName, onPress }: Props) {
  return (
    <View style={styles.root}>
      <Text style={styles.label}>Đối tượng liên quan</Text>
      <AppButton title={`Xem Lead liên quan · ${leadName}`} variant="secondary" onPress={onPress} fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.sm },
  label: { color: colors.inkSoft, fontSize: font.small, fontWeight: '600' },
});
