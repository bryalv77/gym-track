import { defineConfig } from 'astro/config';
import sentry from '@sentry/astro';

// Fully static output → dist/
export default defineConfig({
  output: 'static',
  integrations: [
    sentry({
      org: 'devalv',
      project: 'gym-track-landing',
      sentryUrl: 'https://de.sentry.io/',
      authToken: process.env.SENTRY_AUTH_TOKEN,
      enabled: { client: true, server: false },
    }),
  ],
});
