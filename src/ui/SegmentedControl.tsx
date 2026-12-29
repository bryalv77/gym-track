import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { radius, useTheme } from '../theme';
import { AppText } from './Text';

/** Segmented tabs: a bordered muted track with a sliding raised segment. */
export function SegmentedControl({
  options,
  selectedIndex,
  onChange,
}: {
  options: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
}) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const [position] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (width === 0 || options.length === 0) return;
    Animated.timing(position, {
      toValue: (selectedIndex * width) / options.length,
      duration: 150,
      useNativeDriver: false,
    }).start();
  }, [selectedIndex, width, options.length, position]);

  return (
    <View
      style={[styles.container, { backgroundColor: colors.fill, borderColor: colors.separatorSolid }]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 && options.length > 0 ? (
        <Animated.View
          style={[
            styles.indicator,
            {
              width: width / options.length - 4,
              backgroundColor: colors.surface,
              borderColor: colors.separatorSolid,
              transform: [{ translateX: position }],
            },
          ]}
        />
      ) : null}
      {options.map((option, index) => {
        const selected = index === selectedIndex;
        return (
          <Pressable
            key={option}
            style={styles.segment}
            onPress={() => onChange(index)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={option}
          >
            <AppText
              style={{
                fontSize: 13,
                fontWeight: '500',
                color: selected ? colors.label : colors.secondaryLabel,
              }}
            >
              {option}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: 2,
    minHeight: 34,
  },
  indicator: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    left: 2,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, zIndex: 1 },
});
