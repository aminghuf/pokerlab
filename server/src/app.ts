import { Hono } from 'hono';
import type Database from 'better-sqlite3';
import { ensureUser } from './db.js';
import { parseCards } from './poker/cards.js';
import { equity } from './poker/equity.js';
import { parseRange, ALL_CLASSES, comboCount, classCombos } from './poker/ranges.js';
import { POSITIONS, RFI, chartGrid, shouldOpen, type Position } from './poker/charts.js';
import { LESSONS, lessonSummaries, starsFor } from './lessons.js';
import { askCoach, coachConfigFromEnv, type CoachConfig } from './coach.js';
import { cardStr } from './poker/cards.js';

type Env = { Variables: { uid: number } };

export interface AppOptions { coach?: CoachConfig; rng?: () => number }

export function createApp(db: Database.Database, opts: AppOptions = {}) {
  const app = new Hono<Env>();
  const coachCfg = opts.coach ?? coachConfigFromEnv();
  const rng = opts.rng ?? Math.random;

  app.onError((err, c) => c.json({ error: err.message }, 400));

  app.get('/api/health', (c) =>
    c.json({ ok: true, users: (db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }).n, coachConfigured: !!coachCfg.apiKey }),
  );

  // Profile = x-profile header (self-hosted, trust-based; add real auth before exposing publicly).
  app.use('/api/*', async (c, next) => {
    const name = (c.req.header('x-profile') ?? 'player').trim().slice(0, 40) || 'player';
    c.set('uid', ensureUser(db, name));
    await next();
  });

  // ---- Equity ----
  app.post('/api/equity', async (c) => {
    const b = await c.req.json<{ hand: string; board?: string; villain?: string; iterations?: number }>();
    const hero = parseCards(b.hand);
    if (hero.length !== 2) throw new Error('hand must be 2 cards, e.g. "AhKd"');
    const board = b.board ? parseCards(b.board) : [];
    parseCards(b.hand + (b.board ?? '')); // duplicate check
    if (![0, 3, 4, 5].includes(board.length)) throw new Error('board must have 0, 3, 4 or 5 cards');
    const iters = Math.min(Math.max(b.iterations ?? 20000, 1000), 200000);
    return c.json(equity([hero[0], hero[1]], b.villain || 'random', board, iters));
  });

  app.post('/api/range/parse', async (c) => {
    const { range } = await c.req.json<{ range: string }>();
    const classes = [...parseRange(range)];
    const combos = classes.reduce((n, h) => n + comboCount(h), 0);
    return c.json({ classes, combos, percent: (combos / 1326) * 100 });
  });

  // ---- Lessons ----
  app.get('/api/lessons', (c) => {
    const rows = db.prepare('SELECT lesson_id, stars FROM lesson_progress WHERE user_id = ?').all(c.get('uid')) as { lesson_id: string; stars: number }[];
    const stars = Object.fromEntries(rows.map((r) => [r.lesson_id, r.stars]));
    return c.json(lessonSummaries().map((l) => ({ ...l, stars: stars[l.id] ?? 0 })));
  });
  app.get('/api/lessons/:id', (c) => {
    const l = LESSONS.find((x) => x.id === c.req.param('id'));
    return l ? c.json(l) : c.json({ error: 'not found' }, 404);
  });
  app.post('/api/lessons/:id/complete', async (c) => {
    const l = LESSONS.find((x) => x.id === c.req.param('id'));
    if (!l) return c.json({ error: 'not found' }, 404);
    const { mistakes } = await c.req.json<{ mistakes: number }>();
    const stars = starsFor(Math.max(0, Math.floor(Number(mistakes) || 0)));
    db.prepare(`INSERT INTO lesson_progress (user_id, lesson_id, stars) VALUES (?, ?, ?)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET stars = MAX(stars, excluded.stars), updated_at = CURRENT_TIMESTAMP`)
      .run(c.get('uid'), l.id, stars);
    return c.json({ stars });
  });

  // ---- Preflop range trainer ----
  app.get('/api/trainer/charts', (c) => c.json({ positions: POSITIONS, ranges: RFI }));
  app.get('/api/trainer/chart/:pos', (c) => {
    const pos = c.req.param('pos').toUpperCase() as Position;
    if (!POSITIONS.includes(pos)) return c.json({ error: 'unknown position' }, 404);
    return c.json({ position: pos, range: RFI[pos], grid: chartGrid(pos) });
  });

  app.get('/api/trainer/spot', (c) => {
    const uid = c.get('uid');
    const wanted = c.req.query('position')?.toUpperCase();
    const pos = (POSITIONS.includes(wanted as Position) ? wanted : POSITIONS[Math.floor(rng() * POSITIONS.length)]) as Position;
    // Spaced repetition: 40% of the time, revisit a hand you got wrong more than right.
    const weak = db.prepare(`SELECT hand, position FROM trainer_stats WHERE user_id = ? AND position = ? AND wrong > 0 AND streak < 3 ORDER BY streak ASC, wrong DESC LIMIT 10`).all(uid, pos) as { hand: string }[];
    let cls: string;
    if (weak.length && rng() < 0.4) cls = weak[Math.floor(rng() * weak.length)].hand;
    else {
      // weight by combos so hands appear as often as dealt
      let r = rng() * 1326;
      cls = ALL_CLASSES[0];
      for (const h of ALL_CLASSES) { r -= comboCount(h); if (r <= 0) { cls = h; break; } }
    }
    const combos = classCombos(cls);
    const [a, b] = combos[Math.floor(rng() * combos.length)];
    return c.json({ position: pos, hand: [cardStr(a), cardStr(b)], handClass: cls, prompt: `Folded to you in ${pos}. Raise or fold?` });
  });

  app.post('/api/trainer/answer', async (c) => {
    const { position, handClass, action } = await c.req.json<{ position: string; handClass: string; action: 'raise' | 'fold' }>();
    const pos = position.toUpperCase() as Position;
    if (!POSITIONS.includes(pos) || !ALL_CLASSES.includes(handClass)) throw new Error('bad spot');
    const correctAction = shouldOpen(pos, handClass) ? 'raise' : 'fold';
    const ok = action === correctAction;
    db.prepare(`INSERT INTO trainer_stats (user_id, position, hand, correct, wrong, streak) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, position, hand) DO UPDATE SET
        correct = correct + excluded.correct, wrong = wrong + excluded.wrong,
        streak = CASE WHEN excluded.correct = 1 THEN streak + 1 ELSE 0 END`)
      .run(c.get('uid'), pos, handClass, ok ? 1 : 0, ok ? 0 : 1, ok ? 1 : 0);
    return c.json({ correct: ok, correctAction, range: RFI[pos] });
  });

  app.get('/api/trainer/stats', (c) => {
    const r = db.prepare('SELECT COALESCE(SUM(correct),0) AS correct, COALESCE(SUM(wrong),0) AS wrong FROM trainer_stats WHERE user_id = ?').get(c.get('uid')) as { correct: number; wrong: number };
    return c.json({ ...r, accuracy: r.correct + r.wrong ? r.correct / (r.correct + r.wrong) : null });
  });

  // ---- AI coach (DeepSeek, OpenAI-compatible) ----
  app.post('/api/coach', async (c) => {
    const body = await c.req.json();
    if (!body?.question) throw new Error('question required');
    try {
      const out = await askCoach(body, coachCfg);
      return c.json(out, out.configured ? 200 : 503);
    } catch (e) {
      return c.json({ error: (e as Error).message }, 502);
    }
  });

  return app;
}
