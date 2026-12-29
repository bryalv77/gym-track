import type { ImageSourcePropType } from 'react-native';
import { findDefaultByName } from './defaultExerciseData';
import { matchCatalogSlug } from './exerciseAnimationMatch';

export interface ExerciseAnimation {
  slug: string;
  frames: ImageSourcePropType[];
  /** `workout-guide` credits Everkinetic and Bryl Lim; `everkinetic` only Everkinetic. */
  credit: 'workout-guide' | 'everkinetic';
}

const WORKOUT_GUIDE_VERSION = '1.0.0';
const WORKOUT_GUIDE_CDN = `https://cdn.jsdelivr.net/npm/@bryllim/workout-guide@${WORKOUT_GUIDE_VERSION}/assets`;

// Starter exercises ship their frames with the app so the guide also works
// offline; every other catalog exercise loads the same frames from the CDN.
const LOCAL_FRAMES: Record<string, ImageSourcePropType[]> = {
  'incline-bench-press': [
    require('../../assets/exercises/incline-bench-press/frame-1.png'),
    require('../../assets/exercises/incline-bench-press/frame-2.png'),
    require('../../assets/exercises/incline-bench-press/frame-3.png'),
  ],
  'one-arm-dumbbell-row': [
    require('../../assets/exercises/one-arm-dumbbell-row/frame-1.png'),
    require('../../assets/exercises/one-arm-dumbbell-row/frame-2.png'),
    require('../../assets/exercises/one-arm-dumbbell-row/frame-3.png'),
  ],
  'bicep-curl': [
    require('../../assets/exercises/bicep-curl/frame-1.png'),
    require('../../assets/exercises/bicep-curl/frame-2.png'),
    require('../../assets/exercises/bicep-curl/frame-3.png'),
  ],
  deadlift: [
    require('../../assets/exercises/deadlift/frame-1.png'),
    require('../../assets/exercises/deadlift/frame-2.png'),
    require('../../assets/exercises/deadlift/frame-3.png'),
  ],
  squat: [
    require('../../assets/exercises/squat/frame-1.png'),
    require('../../assets/exercises/squat/frame-2.png'),
    require('../../assets/exercises/squat/frame-3.png'),
  ],
  'dumbbell-pullover': [
    require('../../assets/exercises/dumbbell-pullover/frame-1.png'),
    require('../../assets/exercises/dumbbell-pullover/frame-2.png'),
  ],
};

function remoteFrames(slug: string): ImageSourcePropType[] {
  return [1, 2, 3].map((index) => ({
    uri: `${WORKOUT_GUIDE_CDN}/${slug}/frame-${index}.png`,
  }));
}

/** Animated technique guide for an exercise: starter exercises use bundled
 *  frames, other library exercises match the open catalog by name. */
export function getExerciseAnimation(exercise: { name: string }): ExerciseAnimation | null {
  const starter = findDefaultByName(exercise.name);
  if (starter) {
    const frames = starter.animation ? LOCAL_FRAMES[starter.animation] : undefined;
    if (!starter.animation || !frames) return null;
    return {
      slug: starter.animation,
      frames,
      credit: starter.animation === 'dumbbell-pullover' ? 'everkinetic' : 'workout-guide',
    };
  }
  const slug = matchCatalogSlug(exercise.name);
  if (!slug) return null;
  const local = LOCAL_FRAMES[slug];
  return local
    ? { slug, frames: local, credit: slug === 'dumbbell-pullover' ? 'everkinetic' : 'workout-guide' }
    : { slug, frames: remoteFrames(slug), credit: 'workout-guide' };
}
