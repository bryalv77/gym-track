// Creates (or resets) the App Review demo accounts: a demo gym, coach and linked member.
// Run: node --env-file=.dev.vars scripts/seed-demo.mjs <tokenDir>
// Writes credentials to .demo-account (gitignored) and 1-day API tokens to <tokenDir>.
import { neon } from '@neondatabase/serverless';
import { sign } from 'hono/jwt';
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const sql = neon(process.env.DATABASE_URL);
const tokenDir = process.argv[2] ?? '.';
// Same `saltHex:hashHex` PBKDF2-SHA256 format as api/src/utils/crypto.ts.
const hash = (pw) => {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${pbkdf2Sync(pw, salt, 100_000, 32, 'sha256').toString('hex')}`;
};
const id = () => `${Date.now().toString(36)}_${randomBytes(9).toString('base64url')}`;
const password = `Fit-${randomBytes(6).toString('base64url')}`;
const now = Date.now();

const gymId = 'demo_gym';
await sql`INSERT INTO gyms (id, name, coach_code, created_at)
  VALUES (${gymId}, 'Fitlance Demo Gym', ${randomBytes(6).toString('hex')}, ${now})
  ON CONFLICT (id) DO NOTHING`;

async function upsertUser(email, name, role, coachId) {
  const [row] = await sql`
    INSERT INTO users (uid, name, email, password_hash, role, gym_id, coach_id, photo_data, created_at)
    VALUES (${id()}, ${name}, ${email}, ${hash(password)}, ${role}, ${gymId}, ${coachId}, null, ${now})
    ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role,
      gym_id = EXCLUDED.gym_id, coach_id = EXCLUDED.coach_id
    RETURNING uid, email, role`;
  const iat = Math.floor(now / 1000);
  const token = await sign({ sub: row.uid, email, role, iat, exp: iat + 86400 }, process.env.JWT_SECRET, 'HS256');
  writeFileSync(`${tokenDir}/${role}.token`, token);
  return row.uid;
}

const coachUid = await upsertUser('coach.demo@devalv.com', 'Laura Méndez', 'coach', null);
const memberUid = await upsertUser('review.demo@devalv.com', 'Alex Rivera', 'member', coachUid);

writeFileSync('.demo-account',
  `Member (App Review): review.demo@devalv.com\nCoach:  coach.demo@devalv.com\nPassword (both): ${password}\n`);
console.log(`Demo accounts ready (coach ${coachUid}, member ${memberUid}). Credentials in .demo-account`);
