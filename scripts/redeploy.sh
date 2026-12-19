#!/usr/bin/env bash
# Pull the latest code and rebuild + restart the container.
# Usage: ./scripts/redeploy.sh [branch]   (default: claude/gallant-albattani-67z0mq)
set -euo pipefail
cd "$(dirname "$0")/.."
BRANCH="${1:-claude/gallant-albattani-67z0mq}"
git fetch origin "$BRANCH"
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"
docker compose up -d --build
echo "Deployed $(git rev-parse --short HEAD) -> http://localhost:${PORT:-3000}"
