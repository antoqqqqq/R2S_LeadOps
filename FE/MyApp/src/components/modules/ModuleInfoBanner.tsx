import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = {
  title: string;
  description: string;
};

export function ModuleInfoBanner({ title, description }: Props) {
  return (
    <View style={styles.banner}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    backgroundColor: colors.primaryTint,
  },
  title: { color: colors.primary, fontSize: font.small, fontWeight: '800' },
  description: { color: colors.ink, fontSize: 12, lineHeight: 18 },
});
