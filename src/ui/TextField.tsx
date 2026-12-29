import React, { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { radius, useTheme } from '../theme';
import { AppText } from './Text';

export interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string | null;
}

/** shadcn-style form field: 13pt medium label, bordered input, accent focus. */
export function TextField({ label, error, style, multiline, ...inputProps }: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.container}>
      {label ? (
        <AppText style={[styles.label, { color: colors.secondaryLabel }]}>{label}</AppText>
      ) : null}
      <TextInput
        {...inputProps}
        multiline={multiline}
        placeholderTextColor={colors.tertiaryLabel}
        onFocus={(event) => {
          setFocused(true);
          inputProps.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          inputProps.onBlur?.(event);
        }}
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: focused ? colors.accent : colors.separatorSolid,
            color: colors.label,
          },
          multiline && styles.multiline,
          error != null && { borderColor: colors.systemRed },
          style,
        ]}
      />
      {error ? (
        <AppText variant="caption1" color={colors.systemRed}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { fontSize: 13, fontWeight: '500' },
  input: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 40,
    fontSize: 15,
  },
  multiline: {
    minHeight: 100,
    paddingVertical: 10,
    textAlignVertical: 'top',
  },
});
