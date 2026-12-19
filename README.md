# PokerLab

Self-hosted poker trainer, inspired by [Patzer](https://github.com/SikamikanikoBG/patzer) (chess).
Node 20 · TypeScript · Hono · SQLite · React/Vite. One Docker container.

## Features
- **Equity calculator** — hand evaluator + Monte Carlo equity vs a hand or range (`AA`, `77+`, `ATs+`, `A5s-A2s`, `random`).
- **Lessons** — 8 interactive card-by-card lessons (tap cards, order hands, sliders, drag-free quizzes), stars per profile.
- **Preflop range trainer** — raise/fold drills by position (simplified 6-max 100bb RFI charts) with a repeat-your-misses queue.
- **AI coach** — DeepSeek explains hands. The app computes all numbers (equity, pot odds, charts); the model only explains them.

## Run with Docker
```bash
cp .env.example .env     # then put your DeepSeek key in DEEPSEEK_API_KEY
docker compose up -d --build
```
Open http://localhost:3000. The coach works only when `DEEPSEEK_API_KEY` is set; everything else works without it.
Data lives in the `pokerlab-data` volume.

## Update to the latest version
```bash
./scripts/redeploy.sh   # git pull + docker compose up -d --build
```

## Develop
```bash
npm install
npm run dev     # server :3000, web :5173
npm run ci      # typecheck + test + build
```

Profiles are name-based (no passwords): fine on a home network, add auth before exposing it to the internet.
Study tool only. Not for real-time assistance during live play.
