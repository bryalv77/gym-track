import { Hono } from 'hono';
import * as Sentry from '@sentry/cloudflare';
import { cors } from 'hono/cors';
import type { AppEnv } from './types';
import { authRouter } from './routes/auth';
import { usersRouter } from './routes/users';
import { gymsRouter } from './routes/gyms';
import { exercisesRouter } from './routes/exercises';
import { routinesRouter } from './routes/routines';
import { assignmentsRouter } from './routes/assignments';
import { completionsRouter } from './routes/completions';
import { measurementsRouter } from './routes/measurements';
import { selfiesRouter } from './routes/selfies';
import { guestRouter, shareRouter } from './routes/share';

const app = new Hono<AppEnv>();

app.use(Sentry.honoMiddleware(app));

// CORS_ORIGIN is a comma-separated allowlist; native apps send no Origin header.
app.use(
  '*',
  cors({
    origin: (origin, c) =>
      (c.env?.CORS_ORIGIN ?? '').split(',').map((o: string) => o.trim()).includes(origin) ? origin : null,
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  }),
);

// Fail closed instead of signing tokens with a guessable default.
app.use('/api/*', async (c, next) => {
  if (!c.env.JWT_SECRET) return c.json({ error: 'Server misconfigured' }, 500);
  await next();
});

app.get('/api/health', (c) => c.json({ ok: true, service: 'gym-track-api' }));

app.route('/api/auth', authRouter);
app.route('/api/users', usersRouter);
app.route('/api/gyms', gymsRouter);
app.route('/api/exercises', exercisesRouter);
app.route('/api/routines', routinesRouter);
app.route('/api/assignments', assignmentsRouter);
app.route('/api/completions', completionsRouter);
app.route('/api/measurements', measurementsRouter);
app.route('/api/selfies', selfiesRouter);
app.route('/api/share', shareRouter);
app.route('/api/guest', guestRouter);

app.onError((err, c) => {
  Sentry.captureException(err);
  return c.json({ error: 'Internal server error' }, 500);
});

export default Sentry.withSentry(
  (env) => ({
    dsn:
      env.SENTRY_DSN ||
      'https://88b1629a983260edb1f181d5e5dbdb53@o4512526793703424.ingest.de.sentry.io/4512526839578704',
    environment: env.SENTRY_ENVIRONMENT || 'production',
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
    },
    tracesSampleRate: 0.2,
    integrations: [Sentry.consoleLoggingIntegration({ levels: ['warn', 'error'] })],
  }),
  app,
);
