#!/usr/bin/env bash
# Ship a built release to a self-managed server over SSH and activate it atomically.
# Runs in CI (or locally by a human). Every app-specific command comes from project.yml → deploy/commands.
# Required env: SSH_HOST, SSH_USER, APP_ROOT  · Optional: SSH_PORT (22), RUN_MIGRATIONS (false)
set -euo pipefail

get() { node scripts/kit.mjs get "$1" --default "${2:-}"; }
: "${SSH_HOST:?}" "${SSH_USER:?}" "${APP_ROOT:?}"
SSH_PORT="${SSH_PORT:-22}"
SHA="${GITHUB_SHA:-$(git rev-parse HEAD)}"
RELEASE_ID="$(date -u +%Y%m%d%H%M%S)-${SHA:0:7}"
ARTIFACT="$(get deploy.artifact_dir .)"
REMOTE_INSTALL="$(get deploy.remote_install)"
MIGRATE="$(get deploy.migrate)"
RESTART="$(get deploy.restart)"
HEALTH_LOCAL="$(get deploy.health_local_url)"   # e.g. http://127.0.0.1:3000/health (checked on the server before switching is final)
KEEP="$(get deploy.keep_releases 5)"
SSH=(ssh -p "$SSH_PORT" -o StrictHostKeyChecking=yes "$SSH_USER@$SSH_HOST")

echo "→ release $RELEASE_ID from $ARTIFACT"
"${SSH[@]}" "mkdir -p '$APP_ROOT/releases/$RELEASE_ID' '$APP_ROOT/shared' '$APP_ROOT/bin'"
EXCLUDES=(--exclude .git --exclude .env --exclude 'node_modules/.cache')
[ -f .deployignore ] && EXCLUDES+=(--exclude-from .deployignore)
rsync -az --delete -e "ssh -p $SSH_PORT" "${EXCLUDES[@]}" "$ARTIFACT/" "$SSH_USER@$SSH_HOST:$APP_ROOT/releases/$RELEASE_ID/"
rsync -az -e "ssh -p $SSH_PORT" infrastructure/deploy/release-symlink.sh "$SSH_USER@$SSH_HOST:$APP_ROOT/bin/"

REMOTE="set -euo pipefail; cd '$APP_ROOT/releases/$RELEASE_ID'; ln -sfn '$APP_ROOT/shared/.env' .env 2>/dev/null || true"
[ -n "$REMOTE_INSTALL" ] && REMOTE+="; $REMOTE_INSTALL"
if [ "${RUN_MIGRATIONS:-false}" = "true" ] && [ -n "$MIGRATE" ]; then REMOTE+="; $MIGRATE"; fi
REMOTE+="; APP_ROOT='$APP_ROOT' RELEASE_ID='$RELEASE_ID' RESTART_CMD='$RESTART' HEALTH_URL='$HEALTH_LOCAL' bash '$APP_ROOT/bin/release-symlink.sh' activate"
REMOTE+="; APP_ROOT='$APP_ROOT' KEEP='$KEEP' bash '$APP_ROOT/bin/release-symlink.sh' cleanup"
"${SSH[@]}" "$REMOTE"
echo "release_id=$RELEASE_ID" >> "${GITHUB_OUTPUT:-/dev/null}"
echo "✓ deployed $RELEASE_ID"
