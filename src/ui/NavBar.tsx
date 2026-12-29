import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme, disabledOpacity } from '../theme';
import { AppText } from './Text';
import { Ionicons } from './icons';

export interface NavBarProps {
  title: string;
  subtitle?: string;
  /** Large-title mode (iOS large title placed below the compact bar). */
  large?: boolean;
  onBack?: () => void;
  backLabel?: string;
  rightLabel?: string;
  onRight?: () => void;
  rightDisabled?: boolean;
}

/** Navigation bar, theme-aware. Text actions use the accent color. */
export function NavBar({
  title,
  subtitle,
  large = false,
  onBack,
  backLabel,
  rightLabel,
  onRight,
  rightDisabled = false,
}: NavBarProps) {
  const { colors } = useTheme();
  return (
    <View>
      <View style={styles.bar}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            style={styles.sideButton}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={backLabel ?? 'Back'}
          >
            <Ionicons name="chevron-back" size={22} color={colors.accent} />
            {backLabel ? <AppText color={colors.accent} style={styles.actionText}>{backLabel}</AppText> : null}
          </Pressable>
        ) : (
          <View style={{ width: 16 }} />
        )}
        {large ? (
          <View style={{ flex: 1 }} />
        ) : (
          <AppText variant="headline" numberOfLines={1} style={styles.compactTitle}>
            {title}
          </AppText>
        )}
        {rightLabel && onRight ? (
          <Pressable
            onPress={onRight}
            disabled={rightDisabled}
            style={styles.sideButton}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityState={{ disabled: Boolean(rightDisabled) }}
            accessibilityLabel={rightLabel}
          >
            <AppText style={[styles.actionText, { color: colors.accent }, rightDisabled && { opacity: disabledOpacity }]}>
              {rightLabel}
            </AppText>
          </Pressable>
        ) : (
          <View style={{ width: 16 }} />
        )}
      </View>
      {large ? (
        <View style={styles.largeWrap}>
          <AppText variant="largeTitle">{title}</AppText>
          {subtitle ? (
            <AppText variant="subheadline" color={colors.secondaryLabel}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      ) : (
        <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.separator }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { minHeight: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4 },
  sideButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, minHeight: 44 },
  actionText: { fontSize: 15, fontWeight: '500' },
  compactTitle: { flex: 1, textAlign: 'center' },
  largeWrap: { paddingHorizontal: 16, paddingTop: 2, paddingBottom: 8, gap: 2 },
});
