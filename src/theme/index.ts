/**
 * Design tokens modelled on shadcn/ui's semantic palette (zinc neutrals, a
 * single indigo accent) at Linear's density: 1px borders, 4–12px radii,
 * 13–15pt UI text. Components read them through ThemeProvider/useTheme —
 * never statically — so the whole UI re-themes instantly when the user
 * switches modes.
 */

export interface ThemeColors {
  /** Brand accent: links, selected states, focus, progress. */
  accent: string;
  /** Foreground on accent- and primary-colored fills (buttons, chips, avatars). */
  onAccent: string;
  /** Soft accent wash for icon tiles, callouts and secondary buttons. */
  accentTint: string;
  /** High-emphasis action fill: near-black in light, near-white in dark. */
  primary: string;
  /** Dim layer behind modal sheets. */
  scrim: string;

  // Status hues (completion, destructive, cardio) and the avatar palette
  systemGreen: string;
  systemRed: string;
  systemOrange: string;
  systemYellow: string;
  systemPurple: string;
  systemPink: string;
  systemTeal: string;
  systemIndigo: string;
  systemGray: string;
  systemGray2: string;

  // Surfaces
  background: string;
  surface: string;

  // Text
  label: string;
  secondaryLabel: string;
  tertiaryLabel: string;
  quaternaryLabel: string;

  // Lines & fills
  /** Hairline dividers inside grouped lists. */
  separator: string;
  /** Solid 1px border for cards, inputs and chips. */
  separatorSolid: string;
  fill: string;
  fillStrong: string;

  // Tints
  greenTint: string;
  redTint: string;
  orangeTint: string;
  purpleTint: string;

  // Tab bar
  tabBarInactive: string;
}

export const lightColors: ThemeColors = {
  accent: '#5E6AD2',
  onAccent: '#FFFFFF',
  accentTint: 'rgba(94, 106, 210, 0.10)',
  primary: '#18181B',
  scrim: 'rgba(0, 0, 0, 0.4)',
  systemGreen: '#34C759',
  systemRed: '#FF3B30',
  systemOrange: '#FF9500',
  systemYellow: '#FFCC00',
  systemPurple: '#AF52DE',
  systemPink: '#FF2D55',
  systemTeal: '#30B0C7',
  systemIndigo: '#5856D6',
  systemGray: '#71717A',
  systemGray2: '#D4D4D8',

  background: '#FAFAFA',
  surface: '#FFFFFF',

  label: '#18181B',
  secondaryLabel: '#52525B',
  tertiaryLabel: '#71717A',
  quaternaryLabel: '#A1A1AA',

  separator: 'rgba(24, 24, 27, 0.09)',
  separatorSolid: '#E4E4E7',
  fill: 'rgba(24, 24, 27, 0.05)',
  fillStrong: 'rgba(24, 24, 27, 0.10)',

  greenTint: 'rgba(52, 199, 89, 0.14)',
  redTint: 'rgba(255, 59, 48, 0.10)',
  orangeTint: 'rgba(255, 149, 0, 0.12)',
  purpleTint: 'rgba(175, 82, 222, 0.12)',

  tabBarInactive: '#71717A',
};

export const darkColors: ThemeColors = {
  accent: '#7C85DD',
  onAccent: '#141416',
  accentTint: 'rgba(124, 133, 221, 0.16)',
  primary: '#FAFAFA',
  scrim: 'rgba(0, 0, 0, 0.6)',
  systemGreen: '#30D158',
  systemRed: '#FF453A',
  systemOrange: '#FF9F0A',
  systemYellow: '#FFD60A',
  systemPurple: '#BF5AF2',
  systemPink: '#FF375F',
  systemTeal: '#40C8E0',
  systemIndigo: '#5E5CE6',
  systemGray: '#A1A1AA',
  systemGray2: '#3F3F46',

  background: '#0F0F10',
  surface: '#18181B',

  label: '#FAFAFA',
  secondaryLabel: '#A1A1AA',
  tertiaryLabel: '#8A8F98',
  quaternaryLabel: '#52525B',

  separator: 'rgba(250, 250, 250, 0.08)',
  separatorSolid: '#27272A',
  fill: 'rgba(250, 250, 250, 0.06)',
  fillStrong: 'rgba(250, 250, 250, 0.12)',

  greenTint: 'rgba(48, 209, 88, 0.18)',
  redTint: 'rgba(255, 69, 58, 0.16)',
  orangeTint: 'rgba(255, 159, 10, 0.16)',
  purpleTint: 'rgba(191, 90, 242, 0.16)',

  tabBarInactive: '#8A8F98',
};

/** Opacity of a pressed control and of a disabled/dimmed one. */
export const pressedOpacity = 0.6;
export const disabledOpacity = 0.4;

export const radius = {
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  xxl: 16,
  pill: 999,
} as const;

/** Reusable tabular numeral style so live counters and charts don't jitter. */
export const tabularNums = {
  fontVariant: ['tabular-nums' as const],
};

/** Type ramp: tight tracking and 13–15pt body text for a dense, quiet UI. */
export const typography = {
  largeTitle: { fontSize: 26, lineHeight: 32, fontWeight: '600', letterSpacing: -0.4 },
  title1: { fontSize: 22, lineHeight: 28, fontWeight: '600', letterSpacing: -0.3 },
  title2: { fontSize: 19, lineHeight: 26, fontWeight: '600', letterSpacing: -0.2 },
  title3: { fontSize: 17, lineHeight: 24, fontWeight: '600', letterSpacing: -0.2 },
  headline: { fontSize: 15, lineHeight: 20, fontWeight: '600', letterSpacing: -0.1 },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400', letterSpacing: -0.15 },
  callout: { fontSize: 15, lineHeight: 21, fontWeight: '400', letterSpacing: -0.15 },
  subheadline: { fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: -0.1 },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400', letterSpacing: -0.05 },
  caption1: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0 },
  caption2: { fontSize: 11, lineHeight: 14, fontWeight: '500', letterSpacing: 0.1 },
} as const;

export type TypographyVariant = keyof typeof typography;

export { ThemeProvider, useTheme, type ThemePreference } from './ThemeProvider';
