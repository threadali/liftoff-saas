#!/usr/bin/env bash
# Atomic release activation + rollback for self-managed servers (run on the server via SSH).
# Adapt paths, shared dirs and the restart command to the project before use.
#   activate: APP_ROOT=/srv/app RELEASE_ID=20261213-1200-abc123 ./release-symlink.sh activate
#   rollback: APP_ROOT=/srv/app ./release-symlink.sh rollback
#   cleanup:  APP_ROOT=/srv/app KEEP=5 ./release-symlink.sh cleanup
set -euo pipefail

APP_ROOT="${APP_ROOT:?set APP_ROOT}"
RELEASES="$APP_ROOT/releases"
CURRENT="$APP_ROOT/current"
SHARED="$APP_ROOT/shared"
KEEP="${KEEP:-5}"
RESTART_CMD="${RESTART_CMD:-}"        # e.g. your process manager's reload command
HEALTH_URL="${HEALTH_URL:-}"          # e.g. http://127.0.0.1:3000/health

switch_to() {
  ln -sfn "$1" "$APP_ROOT/current.next"
  mv -Tf "$APP_ROOT/current.next" "$CURRENT"
  [ -n "$RESTART_CMD" ] && eval "$RESTART_CMD"
  if [ -n "$HEALTH_URL" ]; then
    for i in $(seq 1 20); do curl -fsS "$HEALTH_URL" >/dev/null && return 0; sleep 3; done
    return 1
  fi
}

case "${1:-}" in
  activate)
    RELEASE_ID="${RELEASE_ID:?set RELEASE_ID}"
    NEW="$RELEASES/$RELEASE_ID"
    test -d "$NEW" || { echo "missing $NEW"; exit 1; }
    # Link shared, persistent paths (env file, uploads, storage) into the release.
    [ -f "$SHARED/.env" ] && ln -sfn "$SHARED/.env" "$NEW/.env"
    PREV="$(readlink -f "$CURRENT" 2>/dev/null || true)"
    if switch_to "$NEW"; then
      echo "active: $RELEASE_ID (previous: ${PREV:-none})"
    else
      echo "health check failed; rolling back"; [ -n "$PREV" ] && switch_to "$PREV"; exit 1
    fi ;;
  rollback)
    CUR="$(readlink -f "$CURRENT")"
    PREV="$(ls -1dt "$RELEASES"/*/ | sed 's:/$::' | grep -vx "$CUR" | head -n1)"
    test -n "$PREV" || { echo "no previous release"; exit 1; }
    switch_to "$PREV" && echo "rolled back to $(basename "$PREV")" ;;
  cleanup)
    CUR="$(readlink -f "$CURRENT")"
    ls -1dt "$RELEASES"/*/ | sed 's:/$::' | grep -vx "$CUR" | tail -n +"$KEEP" | xargs -r rm -rf ;;
  *) echo "usage: $0 activate|rollback|cleanup"; exit 2 ;;
esac
