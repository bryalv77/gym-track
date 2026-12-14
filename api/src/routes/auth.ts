import { Hono } from 'hono';
import type { AppEnv } from '../types';
import {
  MIN_PASSWORD_LENGTH,
  type AuthResponse,
  type ChangePasswordRequest,
  type ForgotPasswordRequest,
  type ResetPasswordRequest,
  type LoginRequest,
  type RegisterRequest,
} from '../../../src/types/api';
import type { Role } from '../../../src/types';
import { getSql, generateId } from '../db/client';
import { mapUserRow } from '../db/mappers';
import { hashPassword, verifyPassword, signAuthToken } from '../utils/crypto';
import { requireAuth } from '../middleware/auth';
import { requireHuman, turnstilePage } from '../middleware/turnstile';
import { RESET_CODE_TTL_MS, newResetCode, resetEmail } from '../utils/resetCode';

export const authRouter = new Hono<AppEnv>();

authRouter.get('/turnstile', (c) => {
  const origins = (c.env.CORS_ORIGIN ?? '').split(',').map((o) => o.trim()).join(' ');
  c.header('Content-Security-Policy', `frame-ancestors ${origins || "'none'"}`);
  const theme = c.req.query('theme') === 'dark' ? 'dark' : 'light';
  return c.html(turnstilePage(c.env.TURNSTILE_SITE_KEY, theme));
});

authRouter.post('/register', requireHuman, async (c) => {
  const body = await c.req.json<RegisterRequest>();
  if (!body.password || body.password.length < MIN_PASSWORD_LENGTH) {
    return c.json({ error: 'Weak password', code: 'auth/weak-password' }, 400);
  }
  const email = (body.email ?? '').trim().toLowerCase();
  const name = (body.name ?? '').trim();
  if (!email || !name) {
    return c.json({ error: 'Missing required fields', code: 'auth/invalid-argument' }, 400);
  }
  // Public sign-up can never create an admin; promote users in the database.
  const role: Role = body.role === 'coach' ? 'coach' : 'member';

  const sql = getSql(c.env);
  const existing = await sql`SELECT uid FROM users WHERE email = ${email} LIMIT 1`;
  if (existing.length > 0) {
    return c.json({ error: 'Email already in use', code: 'auth/email-already-in-use' }, 409);
  }

  if (role === 'coach') {
    if (!body.gymId || !body.coachCode) {
      return c.json({ error: 'Invalid coach code', code: 'auth/invalid-coach-code' }, 403);
    }
    const gymRows = await sql`SELECT coach_code FROM gyms WHERE id = ${body.gymId} LIMIT 1`;
    if (gymRows.length === 0 || String(gymRows[0].coach_code) !== body.coachCode) {
      return c.json({ error: 'Invalid coach code', code: 'auth/invalid-coach-code' }, 403);
    }
  }

  const uid = generateId();
  const passwordHash = await hashPassword(body.password);
  const createdAt = Date.now();
  const gymId = body.gymId ?? null;

  const inserted = await sql`
    INSERT INTO users (uid, name, email, password_hash, role, gym_id, coach_id, photo_data, created_at)
    VALUES (${uid}, ${name}, ${email}, ${passwordHash}, ${role}, ${gymId}, ${null}, ${null}, ${createdAt})
    RETURNING *
  `;

  const profile = mapUserRow(inserted[0]);
  const secret = c.env.JWT_SECRET;
  const token = await signAuthToken({ uid, email, role }, secret);

  const response: AuthResponse = { token, profile };
  return c.json(response, 201);
});

authRouter.post('/login', requireHuman, async (c) => {
  const body = await c.req.json<LoginRequest>();
  const email = (body.email ?? '').trim().toLowerCase();
  const sql = getSql(c.env);

  const rows = await sql`SELECT * FROM users WHERE email = ${email} LIMIT 1`;
  if (rows.length === 0) {
    return c.json({ error: 'User not found', code: 'auth/user-not-found' }, 401);
  }

  const row = rows[0];
  const storedHash = String(row.password_hash ?? '');
  const valid = await verifyPassword(body.password ?? '', storedHash);
  if (!valid) {
    return c.json({ error: 'Invalid credentials', code: 'auth/invalid-credential' }, 401);
  }

  const profile = mapUserRow(row);
  const secret = c.env.JWT_SECRET;
  const token = await signAuthToken(
    { uid: profile.uid, email: profile.email, role: profile.role },
    secret,
  );

  const response: AuthResponse = { token, profile };
  return c.json(response);
});

const MAX_RESET_ATTEMPTS = 5;

authRouter.post('/forgot-password', requireHuman, async (c) => {
  const body = await c.req.json<ForgotPasswordRequest>();
  const email = (body.email ?? '').trim().toLowerCase();
  const sql = getSql(c.env);
  const rows = await sql`SELECT uid FROM users WHERE email = ${email} LIMIT 1`;
  // Same answer whether or not the account exists, so this can't be used to find accounts.
  if (rows.length === 0) return c.json({ ok: true });

  const code = newResetCode();
  const expiresAt = Date.now() + RESET_CODE_TTL_MS;
  // A code younger than a minute is kept, so nobody can flood an inbox.
  const saved = await sql`
    INSERT INTO password_resets (uid, code_hash, expires_at)
    VALUES (${rows[0].uid}, ${await hashPassword(code)}, ${expiresAt})
    ON CONFLICT (uid) DO UPDATE SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at, attempts = 0
    WHERE password_resets.expires_at < ${expiresAt - 60_000}
    RETURNING uid
  `;
  if (saved.length > 0) {
    // Sent after responding so timing doesn't reveal whether the account exists.
    c.executionCtx.waitUntil(
      c.env.EMAIL.send(resetEmail(email, code, body.lang)).catch((error) =>
        console.error('Password reset email failed', error),
      ),
    );
  }
  return c.json({ ok: true });
});

authRouter.post('/reset-password', requireHuman, async (c) => {
  const body = await c.req.json<ResetPasswordRequest>();
  if (!body.newPassword || body.newPassword.length < MIN_PASSWORD_LENGTH) {
    return c.json({ error: 'Weak password', code: 'auth/weak-password' }, 400);
  }
  const email = (body.email ?? '').trim().toLowerCase();
  const sql = getSql(c.env);
  // Count the attempt before checking it, so parallel guesses can't exceed the limit.
  const rows = await sql`
    UPDATE password_resets r SET attempts = r.attempts + 1
    FROM users u
    WHERE u.uid = r.uid AND u.email = ${email}
      AND r.expires_at > ${Date.now()} AND r.attempts < ${MAX_RESET_ATTEMPTS}
    RETURNING r.uid, r.code_hash
  `;
  if (rows.length === 0 || !(await verifyPassword((body.code ?? '').trim(), String(rows[0].code_hash)))) {
    return c.json({ error: 'Invalid or expired code', code: 'auth/invalid-reset-code' }, 400);
  }
  await sql`UPDATE users SET password_hash = ${await hashPassword(body.newPassword)} WHERE uid = ${rows[0].uid}`;
  await sql`DELETE FROM password_resets WHERE uid = ${rows[0].uid}`;
  return c.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (c) => {
  const user = c.get('user');
  const sql = getSql(c.env);
  const rows = await sql`SELECT * FROM users WHERE uid = ${user.uid} LIMIT 1`;
  if (rows.length === 0) {
    return c.json({ error: 'User not found', code: 'auth/user-not-found' }, 404);
  }
  return c.json(mapUserRow(rows[0]));
});

authRouter.post('/change-password', requireAuth, async (c) => {
  const user = c.get('user');
  const body = await c.req.json<ChangePasswordRequest>();
  const sql = getSql(c.env);

  const rows = await sql`SELECT password_hash FROM users WHERE uid = ${user.uid} LIMIT 1`;
  if (rows.length === 0) {
    return c.json({ error: 'User not found', code: 'auth/user-not-found' }, 404);
  }

  const valid = await verifyPassword(
    body.currentPassword ?? '',
    String(rows[0].password_hash ?? ''),
  );
  if (!valid) {
    return c.json({ error: 'Current password incorrect', code: 'auth/wrong-password' }, 401);
  }

  const newHash = await hashPassword(body.newPassword);
  await sql`UPDATE users SET password_hash = ${newHash} WHERE uid = ${user.uid}`;
  return c.json({ ok: true });
});
