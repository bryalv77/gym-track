import * as Sentry from '@sentry/react-native';
import type { UserProfile } from '../types';

export const navigationIntegration = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: true,
});

const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN?.trim() || '';

let initialized = false;

export function initSentry(): void {
  if (initialized || !SENTRY_DSN) return;
  initialized = true;

  Sentry.init({
    dsn: SENTRY_DSN,
    environment: __DEV__ ? 'development' : 'production',
    enableLogs: true,
    tracesSampleRate: __DEV__ ? 1.0 : 0.2,
    sendDefaultPii: false,
    integrations: [
      navigationIntegration,
      Sentry.consoleLoggingIntegration({ levels: ['warn', 'error'] }),
    ],
  });
}

export function setSentryUser(profile: UserProfile | null): void {
  if (!SENTRY_DSN) return;
  if (!profile) {
    Sentry.setUser(null);
    Sentry.setTag('user_role', 'anonymous');
    return;
  }
  Sentry.setUser({
    id: profile.uid,
    username: profile.guest ? 'guest' : profile.role,
  });
  Sentry.setTag('user_role', profile.guest ? 'guest' : profile.role);
}

export function captureError(error: unknown, context?: Record<string, unknown>): void {
  if (!SENTRY_DSN) return;
  Sentry.captureException(error, context ? { extra: context } : undefined);
}

export const logger = Sentry.logger;
export { Sentry };
