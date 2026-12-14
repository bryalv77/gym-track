// Run with: pnpm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { newResetCode, resetEmail } from '../src/utils/resetCode.ts';

test('reset codes are six digits and reach the email text', () => {
  for (let i = 0; i < 200; i++) assert.match(newResetCode(), /^\d{6}$/);
  assert.match(resetEmail('a@b.co', '012345', 'es').text, /012345/);
  for (const lang of ['xx', 'toString', undefined]) {
    assert.equal(resetEmail('a@b.co', '1', lang).subject, 'Your Fitlance password code');
  }
});
