# PokerLab

Self-hosted poker trainer, inspired by [Patzer](https://github.com/SikamikanikoBG/patzer) (chess).

Stack: Node 20 · TypeScript · Hono · better-sqlite3 · React · Vite. One Docker container.

```bash
npm install
npm run dev        # server :3000, web :5173
npm run ci         # typecheck + test + build
docker compose up  # production-style, http://localhost:3000
```
