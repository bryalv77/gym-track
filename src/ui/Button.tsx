import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { radius, useTheme, disabledOpacity } from '../theme';
import { Ionicons, type IconName } from './icons';
import { AppText } from './Text';

type ButtonVariant = 'filled' | 'outline' | 'tinted' | 'plain' | 'destructive';
type ButtonSize = 'lg' | 'md' | 'sm';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

/** shadcn-style button: `filled` is the one primary action per view, `outline`
 *  a bordered secondary, `tinted` a soft accent, `plain` a text link and
 *  `destructive` a soft red. */
export function Button({
  label,
  onPress,
  variant = 'filled',
  size = 'lg',
  icon,
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const heights: Record<ButtonSize, number> = { lg: 44, md: 38, sm: 30 };
  const fontSizes: Record<ButtonSize, number> = { lg: 15, md: 14, sm: 13 };

  const textColor =
    variant === 'filled'
      ? colors.onAccent
      : variant === 'destructive'
        ? colors.systemRed
        : variant === 'outline'
          ? colors.label
          : colors.accent;

  const backgroundColor =
    variant === 'filled'
      ? colors.primary
      : variant === 'destructive'
        ? colors.redTint
        : variant === 'tinted'
          ? colors.accentTint
          : 'transparent';

  const isDisabled = Boolean(disabled || loading);

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: heights[size],
          paddingVertical: size === 'sm' ? 4 : 8,
          backgroundColor,
          borderRadius: radius.md,
          paddingHorizontal: size === 'sm' ? 12 : 16,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: colors.separatorSolid,
        },
        (pressed || disabled) && styles.dimmed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={fontSizes[size] + 1} color={textColor} /> : null}
          <AppText
            style={{
              color: textColor,
              fontSize: fontSizes[size],
              fontWeight: '500',
              letterSpacing: -0.1,
            }}
          >
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    width: '100%',
  },
  dimmed: { opacity: disabledOpacity },
});
