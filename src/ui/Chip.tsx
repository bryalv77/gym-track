import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { radius, useTheme, pressedOpacity } from '../theme';
import { AppText } from './Text';

/** Toggleable bordered chip used for filters and pickers; the selected one
 *  fills with the primary color. Weight never changes on selection. */
export function Chip({
  label,
  selected = false,
  disabled = false,
  onPress,
}: {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={
        onPress ? { selected: Boolean(selected), disabled: Boolean(disabled) } : undefined
      }
      accessibilityLabel={onPress ? label : undefined}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : 'transparent',
          borderColor: selected ? colors.primary : colors.separatorSolid,
        },
        (pressed || disabled) && { opacity: pressedOpacity },
      ]}
    >
      <AppText
        style={{
          fontSize: 13,
          fontWeight: '500',
          color: selected ? colors.onAccent : colors.secondaryLabel,
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 30,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
