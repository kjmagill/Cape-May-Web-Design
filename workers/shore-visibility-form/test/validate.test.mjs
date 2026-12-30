import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSubmission } from '../src/validate.js';
const good = { business: 'Harborlight Painting Co.', town: 'Cape May', website: 'example.com', businessType: 'Painter', email: 'a@example.com' };
test('accepts a complete submission', () => assert.equal(validateSubmission(good).ok, true));
test('no-website flag skips website check', () => assert.equal(validateSubmission({ ...good, website: '', noWebsite: true }).ok, true));
test('rejects bad email, type, and missing fields', () => {
  const r = validateSubmission({ email: 'nope', businessType: 'Wizard' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.email && r.errors.businessType && r.errors.business && r.errors.town);
});
