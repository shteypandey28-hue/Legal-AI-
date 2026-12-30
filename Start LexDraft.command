#!/bin/bash
set -eu
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
cd "$(dirname "$0")"
echo "Starting LexDraft locally…"
for port in 3000 8000; do
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null; then
    echo "Port $port is already in use. Check the running server before starting LexDraft."
    exit 1
  fi
done
(cd backend && exec env DEBUG=false venv/bin/python -m uvicorn src.main:app --host 127.0.0.1 --port 8000 --no-access-log) &
api=$!
cleanup() {
  kill "$api" 2>/dev/null || true
  if [[ -n "${web:-}" ]]; then kill "$web" 2>/dev/null || true; fi
}
trap cleanup EXIT
trap 'exit 0' INT TERM
wait_for_lexdraft() {
  for attempt in {1..90}; do
    kill -0 "$1" 2>/dev/null || { echo "Server stopped. See the error above."; return 1; }
    if curl --silent --max-time 10 --fail "$2" >/dev/null; then return 0; fi
    sleep 1
  done
  echo "Startup timed out."
  return 1
}
wait_for_lexdraft "$api" http://127.0.0.1:8000/api/health
(cd frontend && exec env NEXT_TELEMETRY_DISABLED=1 node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port 3000) &
web=$!
wait_for_lexdraft "$web" http://localhost:3000/dashboard
echo 'Ready at http://localhost:3000/dashboard. Leave this window open. Press Control-C to stop.'
open http://localhost:3000/dashboard || true
wait "$web"
