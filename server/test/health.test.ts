import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { openDb } from '../src/db.js';

it('GET /api/health', async () => {
  const res = await createApp(openDb(':memory:')).request('/api/health');
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ ok: true, users: 0 });
});
