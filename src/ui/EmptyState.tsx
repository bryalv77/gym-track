import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './Text';
import { Ionicons, type IconName } from './icons';

/** Quiet placeholder when a list has no content yet: a small muted icon and
 *  text that says what the user will get once there is data. */
export function EmptyState({
  icon,
  title,
  message,
}: {
  icon: IconName;
  title: string;
  message?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={24} color={colors.tertiaryLabel} />
      <AppText variant="headline" align="center">
        {title}
      </AppText>
      {message ? (
        <AppText
          variant="subheadline"
          color={colors.secondaryLabel}
          align="center"
          style={styles.message}
        >
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 8, paddingVertical: 32, paddingHorizontal: 16 },
  message: { maxWidth: 280 },
});
