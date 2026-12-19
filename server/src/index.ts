import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from './app.js';
import { openDb } from './db.js';

const db = openDb(process.env.DB_PATH ?? './data/pokerlab.db');
const app = createApp(db);
const webDir = process.env.WEB_DIR ?? '../web/dist';
app.use('/*', serveStatic({ root: webDir }));
app.get('*', serveStatic({ path: `${webDir}/index.html` }));

const port = Number(process.env.PORT ?? 3000);
serve({ fetch: app.fetch, port }, () => console.log(`pokerlab listening on :${port}`));
