import * as Sentry from '@sentry/astro';

Sentry.init({
  dsn:
    import.meta.env.PUBLIC_SENTRY_DSN ||
    'https://0ab87181c809d005c6e26c07b223b140@o4512526793703424.ingest.de.sentry.io/4512526866120784',
  environment: import.meta.env.PROD ? 'production' : 'development',
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
  },
  tracesSampleRate: 0.2,
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.consoleLoggingIntegration({ levels: ['warn', 'error'] }),
  ],
});
