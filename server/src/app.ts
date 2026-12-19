import { Hono } from 'hono';
import type Database from 'better-sqlite3';

export function createApp(db: Database.Database) {
  const app = new Hono();
  app.get('/api/health', (c) =>
    c.json({ ok: true, users: (db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }).n }),
  );
  return app;
}
