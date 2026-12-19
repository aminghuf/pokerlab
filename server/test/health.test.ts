import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { openDb } from '../src/db.js';

const mk = (coach?: any) => createApp(openDb(':memory:'), { coach: coach ?? { baseUrl: 'http://x', model: 'm' } });
const post = (app: ReturnType<typeof mk>, url: string, body: unknown, profile = 'tester') =>
  app.request(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-profile': profile }, body: JSON.stringify(body) });

describe('api', () => {
  it('health', async () => {
    const res = await mk().request('/api/health');
    expect(await res.json()).toEqual({ ok: true, users: 0, coachConfigured: false });
  });

  it('equity endpoint + validation', async () => {
    const app = mk();
    const ok = await post(app, '/api/equity', { hand: 'AhAd', villain: 'KK', iterations: 5000 });
    expect((await ok.json() as any).equity).toBeGreaterThan(0.75);
    expect((await post(app, '/api/equity', { hand: 'AhAh' })).status).toBe(400);
    expect((await post(app, '/api/equity', { hand: 'AhKd', board: 'Ah2c3d' })).status).toBe(400);
  });

  it('lessons: list, hide answers, grade, persist best stars per profile', async () => {
    const app = mk();
    const lesson = await (await app.request('/api/lessons/pot-odds')).json() as any;
    expect(lesson.quiz[0]).not.toHaveProperty('answer');
    const bad = await (await post(app, '/api/lessons/pot-odds/submit', { answers: [0, 0] })).json() as any;
    expect(bad.stars).toBe(0);
    const good = await (await post(app, '/api/lessons/pot-odds/submit', { answers: [1, 1] })).json() as any;
    expect(good.stars).toBe(3);
    await post(app, '/api/lessons/pot-odds/submit', { answers: [0, 0] }); // doesn't lower stars
    const list = await (await app.request('/api/lessons', { headers: { 'x-profile': 'tester' } })).json() as any[];
    expect(list.find((l) => l.id === 'pot-odds').stars).toBe(3);
    const other = await (await app.request('/api/lessons', { headers: { 'x-profile': 'other' } })).json() as any[];
    expect(other.find((l) => l.id === 'pot-odds').stars).toBe(0);
  });

  it('trainer: spot → answer → stats, and misses come back', async () => {
    const app = mk();
    const spot = await (await app.request('/api/trainer/spot?position=utg', { headers: { 'x-profile': 't' } })).json() as any;
    expect(spot.position).toBe('UTG');
    const ans = await (await post(app, '/api/trainer/answer', { position: 'UTG', handClass: 'AA', action: 'raise' }, 't')).json() as any;
    expect(ans).toMatchObject({ correct: true, correctAction: 'raise' });
    const wrong = await (await post(app, '/api/trainer/answer', { position: 'UTG', handClass: '72o', action: 'raise' }, 't')).json() as any;
    expect(wrong).toMatchObject({ correct: false, correctAction: 'fold' });
    const stats = await (await app.request('/api/trainer/stats', { headers: { 'x-profile': 't' } })).json() as any;
    expect(stats).toMatchObject({ correct: 1, wrong: 1, accuracy: 0.5 });
    // rng < 0.4 → picks from the weak list
    const app2 = createApp(openDb(':memory:'), { rng: () => 0.1 });
    await post(app2, '/api/trainer/answer', { position: 'UTG', handClass: '72o', action: 'raise' }, 't');
    const again = await (await app2.request('/api/trainer/spot?position=UTG', { headers: { 'x-profile': 't' } })).json() as any;
    expect(again.handClass).toBe('72o');
  });

  it('coach: unconfigured returns facts + 503; configured calls DeepSeek-style API with facts', async () => {
    const req = { question: 'Should I call?', hand: 'AhKd', board: 'Qs7c2d', villainRange: 'QQ,77', pot: 100, bet: 50 };
    const off = await post(mk(), '/api/coach', req);
    expect(off.status).toBe(503);
    expect(((await off.json()) as any).facts.join('\n')).toContain('need 33.3% equity');

    let seen: any;
    const fetchImpl = (async (url: string, init: any) => {
      seen = { url, headers: init.headers, body: JSON.parse(init.body) };
      return new Response(JSON.stringify({ choices: [{ message: { content: 'Call.' } }] }), { status: 200 });
    }) as unknown as typeof fetch;
    const on = await post(mk({ apiKey: 'sk-test', baseUrl: 'https://api.deepseek.com', model: 'deepseek-flash', fetchImpl }), '/api/coach', req);
    expect(await on.json()).toMatchObject({ configured: true, answer: 'Call.' });
    expect(seen.url).toBe('https://api.deepseek.com/chat/completions');
    expect(seen.headers.Authorization).toBe('Bearer sk-test');
    expect(seen.body.model).toBe('deepseek-flash');
    expect(seen.body.messages[1].content).toContain('Hero equity vs QQ,77');
  });
});
