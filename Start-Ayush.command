#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
fail(){ echo "$1"; exit 1; }
command -v npm >/dev/null || fail "Install Node.js 22 LTS and reopen this launcher."
command -v docker >/dev/null || fail "Install Docker Desktop and reopen this launcher."
if ! docker info >/dev/null 2>&1; then
  echo "Starting Docker Desktop…"
  open -a Docker
  for i in {1..90}; do
    docker info >/dev/null 2>&1 && break
    sleep 2
  done
  docker info >/dev/null 2>&1 || fail "Finish Docker Desktop setup, then retry."
fi
if [[ ! -f backend/.env ]]; then
  (umask 077; cat backend/.env.example >backend/.env; echo "JWT_SECRET=$(openssl rand -hex 32)" >>backend/.env)
fi
grep -Fxq 'DATABASE_URL=postgresql://postgres:ayushdev@localhost:5433/ayush' backend/.env || fail "Custom database detected. Follow README setup to avoid seeding the wrong database."
if docker container inspect ayush-postgres >/dev/null 2>&1; then
  docker start ayush-postgres
else
  docker run --name ayush-postgres -e POSTGRES_PASSWORD=ayushdev -e POSTGRES_DB=ayush -p 127.0.0.1:5433:5432 -v ayush-data:/var/lib/postgresql/data -d postgres:16
fi
for i in {1..45}; do
  docker exec ayush-postgres pg_isready -h localhost -U postgres -d ayush >/dev/null && break
  sleep 2
done
docker exec ayush-postgres pg_isready -h localhost -U postgres -d ayush || fail "PostgreSQL did not start."
if [[ ! -x node_modules/.bin/next || ! -x node_modules/.bin/concurrently || ! -x node_modules/.bin/prisma ]]; then
  npm install
fi
npm run db
if lsof -nP -iTCP:3000 -sTCP:LISTEN >/dev/null; then
  fail "Port 3000 is already in use. Check the existing server before restarting."
fi
api=5000
if lsof -nP -iTCP:5000 -sTCP:LISTEN >/dev/null; then api=5001; fi
export NEXT_PUBLIC_API_URL="http://localhost:$api/api"
echo "Keep this window open while shopping. Press Control+C to stop."
(
  for i in {1..90}; do
    if curl -fsS --max-time 5 "$NEXT_PUBLIC_API_URL/categories" >/dev/null 2>&1 && curl -fsS --max-time 15 http://localhost:3000/ >/dev/null 2>&1; then
      open http://localhost:3000/
      exit 0
    fi
    sleep 2
  done
) &
watcher=$!
trap 'kill "$watcher" 2>/dev/null || true' EXIT
node_modules/.bin/concurrently -k "PORT=$api npm run dev -w backend" "npm run dev -w frontend -- --port 3000"
