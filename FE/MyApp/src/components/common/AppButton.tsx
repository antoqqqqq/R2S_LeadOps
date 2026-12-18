import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
};

export function AppButton({ title, onPress, variant = 'primary', loading, disabled, fullWidth, style }: Props) {
  const inactive = disabled || loading;
  const textColor = variant === 'secondary' ? colors.primary : '#FFFFFF';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        fullWidth && { alignSelf: 'stretch' },
        variant === 'primary' && { backgroundColor: pressed ? colors.primaryPressed : colors.primary },
        variant === 'danger' && { backgroundColor: pressed ? colors.dangerPressed : colors.danger },
        variant === 'secondary' && {
          backgroundColor: pressed ? colors.primaryTint : colors.surface,
          borderWidth: 1.5,
          borderColor: colors.primary,
        },
        disabled && variant !== 'secondary' && { backgroundColor: colors.disabled },
        disabled && variant === 'secondary' && { borderColor: colors.disabled },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <Text style={[styles.text, { color: disabled && variant === 'secondary' ? colors.disabled : textColor }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: font.body, fontWeight: '600' },
});
