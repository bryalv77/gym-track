import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { radius, useTheme } from '../theme';
import { Ionicons } from './icons';

/** Square checkbox (shadcn): 1px neutral border, primary fill when checked. */
export function Checkbox({ checked, onPress }: { checked: boolean; onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={({ pressed }) => [
        styles.box,
        {
          borderWidth: 1,
          borderRadius: radius.sm,
          borderColor: checked ? colors.primary : colors.systemGray2,
          backgroundColor: checked ? colors.primary : 'transparent',
        },
        pressed && styles.pressed,
      ]}
    >
      {checked ? <Ionicons name="checkmark" size={15} color={colors.onAccent} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.92 }] },
});
