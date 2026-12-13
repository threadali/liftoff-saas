#!/usr/bin/env bash
# Poll a health endpoint until it answers 2xx or time runs out.  Usage: health-check.sh <base-url> [path] [seconds]
set -euo pipefail
BASE="${1:?base url}"; PATH_="${2:-$(node scripts/kit.mjs get deploy.health_path --default /health)}"; LIMIT="${3:-90}"
end=$((SECONDS + LIMIT))
until curl -fsS --max-time 5 "$BASE$PATH_" >/dev/null; do
  [ $SECONDS -ge $end ] && { echo "✖ $BASE$PATH_ not healthy after ${LIMIT}s"; exit 1; }
  sleep 3
done
echo "✓ $BASE$PATH_ healthy"
