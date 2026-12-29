import React from 'react';
import { StyleSheet, View } from 'react-native';
import { radius, useTheme } from '../theme';

/** Thin progress track. */
export function ProgressBar({
  progress,
  color,
  height = 6,
}: {
  progress: number;
  color?: string;
  height?: number;
}) {
  const { colors } = useTheme();
  const clamped = Math.min(1, Math.max(0, progress));
  return (
    <View style={[styles.track, { height, backgroundColor: colors.fill }]}>
      <View
        style={{
          width: `${clamped * 100}%`,
          backgroundColor: color ?? colors.accent,
          borderRadius: radius.pill,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { borderRadius: radius.pill, overflow: 'hidden', flexDirection: 'row' },
});
