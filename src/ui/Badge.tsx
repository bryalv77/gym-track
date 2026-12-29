import React from 'react';
import { StyleSheet, View } from 'react-native';
import { radius, useTheme, type ThemeColors } from '../theme';
import { AppText } from './Text';

type BadgeVariant = 'neutral' | 'accent' | 'green' | 'orange';

function palette(colors: ThemeColors): Record<BadgeVariant, { background: string; foreground: string }> {
  return {
    neutral: { background: colors.fill, foreground: colors.secondaryLabel },
    accent: { background: colors.accentTint, foreground: colors.accent },
    green: { background: colors.greenTint, foreground: colors.systemGreen },
    orange: { background: colors.orangeTint, foreground: colors.systemOrange },
  };
}

/** Small tinted label for an exception worth noticing (a status, a role). */
export function Badge({ label, variant = 'neutral' }: { label: string; variant?: BadgeVariant }) {
  const { colors } = useTheme();
  const tone = palette(colors)[variant];
  return (
    <View style={[styles.badge, { backgroundColor: tone.background }]}>
      <AppText style={{ color: tone.foreground, fontSize: 11, fontWeight: '500' }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minHeight: 18,
    paddingVertical: 1,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
