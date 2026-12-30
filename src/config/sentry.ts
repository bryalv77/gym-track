import * as Sentry from '@sentry/react-native';
import type { UserProfile } from '../types';

export const navigationIntegration = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: true,
});

const SENTRY_DSN =
  process.env.EXPO_PUBLIC_SENTRY_DSN?.trim() ||
  'https://9feeae889e7910c284b3c8fbf055ad35@o4512526793703424.ingest.de.sentry.io/4512526822473808';

let initialized = false;

export function initSentry(): void {
  if (initialized) return;
  if (process.env.NODE_ENV === 'test' || process.env.JEST_WORKER_ID || process.env.VITEST) return;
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
  Sentry.captureException(error, context ? { extra: context } : undefined);
}

export const logger = Sentry.logger;
export { Sentry };
