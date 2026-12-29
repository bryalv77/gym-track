import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { radius, useTheme } from '../theme';
import { AppText } from '../ui';
import { animationSequence } from '../utils/exerciseAnimationMatch';
import { openExternalUrl } from '../utils/link';

const FRAME_MS = 420;
const LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/';

/** Looping flipbook of the exercise illustration frames on a dark tile (the
 *  line art is white). Loops the frames forward and back; pauses until every
 *  frame has loaded so a slow network never flashes blank frames. */
export function ExerciseAnimation({
  frames,
  creditLabel,
  onError,
}: {
  frames: ImageSourcePropType[];
  creditLabel: string;
  onError: () => void;
}) {
  const { colors } = useTheme();
  const [loaded, setLoaded] = useState<boolean[]>(() => frames.map(() => false));
  const [step, setStep] = useState(0);
  const sequence = useMemo(() => animationSequence(frames.length), [frames.length]);
  const ready = loaded.every(Boolean);

  useEffect(() => {
    if (!ready || sequence.length < 2) return;
    const timer = setInterval(() => setStep((value) => (value + 1) % sequence.length), FRAME_MS);
    return () => clearInterval(timer);
  }, [ready, sequence.length]);

  const active = ready ? sequence[step] : 0;

  return (
    <View style={styles.container}>
      <View style={[styles.tile, { borderColor: colors.separatorSolid }]}>
        {frames.map((frame, index) => (
          <Image
            key={index}
            source={frame}
            style={[styles.frame, index === active ? styles.visible : styles.hidden]}
            resizeMode="contain"
            fadeDuration={0}
            onLoad={() =>
              setLoaded((prev) => (prev[index] ? prev : prev.map((done, i) => done || i === index)))
            }
            onError={onError}
          />
        ))}
      </View>
      <Pressable onPress={() => openExternalUrl(LICENSE_URL)} accessibilityRole="link" hitSlop={6}>
        <AppText variant="caption1" color={colors.tertiaryLabel}>
          {creditLabel}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  tile: {
    height: 200,
    borderRadius: radius.xl,
    borderWidth: 1,
    backgroundColor: '#141416',
    overflow: 'hidden',
  },
  frame: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  visible: { opacity: 1 },
  hidden: { opacity: 0 },
});
