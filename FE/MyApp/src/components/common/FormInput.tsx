import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';
import { FieldFrame } from './FieldFrame';

type Props = TextInputProps & {
  label?: string;
  required?: boolean;
  error?: string;
  icon?: React.ReactNode; // biểu tượng bên trái
};

export function FormInput({ label, required, error, icon, multiline, secureTextEntry, style, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secureTextEntry);

  return (
    <FieldFrame label={label} required={required} error={error}>
      <View
        style={[
          styles.box,
          multiline && styles.boxMultiline,
          focused && { borderColor: colors.primary },
          !!error && { borderColor: colors.danger },
        ]}
      >
        {icon ? <View style={styles.icon}>{icon}</View> : null}
        <TextInput
          {...rest}
          multiline={multiline}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={colors.inkSoft}
          style={[styles.input, multiline && { minHeight: 96, textAlignVertical: 'top' }, style]}
        />
        {secureTextEntry ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8} accessibilityRole="button">
            <Text style={styles.toggle}>{hidden ? 'Hiện' : 'Ẩn'}</Text>
          </Pressable>
        ) : null}
      </View>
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
  boxMultiline: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  icon: { marginRight: spacing.sm },
  input: { flex: 1, fontSize: font.body, color: colors.ink, paddingVertical: spacing.sm },
  toggle: { fontSize: font.small, fontWeight: '600', color: colors.primary, marginLeft: spacing.sm },
});
