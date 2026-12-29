import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { radius, useTheme } from '../theme';
import { Button, Ionicons } from '../ui';
import type { Exercise } from '../types';
import { getExerciseAnimation } from '../utils/exerciseAnimations';
import { openExternalUrl } from '../utils/link';
import { useResetOnChange } from '../utils/useResetOnChange';
import { ExerciseAnimation } from './ExerciseAnimation';

/** Technique guide for an exercise: the animated avatar when the exercise
 *  matches the illustration library, otherwise the coach's image/GIF, otherwise
 *  a placeholder. An optional "watch demo" button opens a video link. */
export function ExerciseMediaView({ exercise }: { exercise: Exercise }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [imageFailed, setImageFailed] = useState(false);
  const [animationFailed, setAnimationFailed] = useState(false);
  const animation = getExerciseAnimation(exercise);

  useResetOnChange([exercise.id, exercise.name], () => {
    setImageFailed(false);
    setAnimationFailed(false);
  });

  const showAnimation = animation != null && !animationFailed;
  const showImage =
    !showAnimation && exercise.imageUrl != null && exercise.imageUrl.length > 0 && !imageFailed;
  const credit =
    animation?.credit === 'everkinetic'
      ? t('library.media.creditEverkinetic')
      : t('library.media.credit');

  return (
    <View style={styles.container}>
      {showAnimation && animation ? (
        <ExerciseAnimation
          key={animation.slug}
          frames={animation.frames}
          creditLabel={credit}
          onError={() => setAnimationFailed(true)}
        />
      ) : showImage ? (
        <Image
          source={{ uri: exercise.imageUrl }}
          style={[styles.image, { backgroundColor: colors.fill }]}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <View style={[styles.image, styles.placeholder, { backgroundColor: colors.fill }]}>
          <Ionicons name="barbell-outline" size={34} color={colors.systemGray} />
        </View>
      )}
      {exercise.videoUrl ? (
        <Button
          label={t('library.media.watchDemo')}
          icon="play-circle-outline"
          variant="tinted"
          size="md"
          onPress={() => openExternalUrl(exercise.videoUrl as string)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  image: { height: 180, width: '100%', borderRadius: radius.lg },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
});
