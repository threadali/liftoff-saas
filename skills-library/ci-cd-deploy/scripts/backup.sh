#!/usr/bin/env bash
# Generic, store-agnostic backup wrapper (run on the server or a backup host via cron/CI).
# The dump command is store-specific and is set by data-architect / ci-cd-deploy per data store:
#   BACKUP_CMD   command that writes a dump to stdout   (required)
#   BACKUP_DIR   where to keep encrypted dumps           (default /var/backups/app)
#   BACKUP_KEEP  how many to keep                         (default 14)
#   BACKUP_RECIPIENT  age/gpg recipient for encryption   (recommended)
set -euo pipefail
: "${BACKUP_CMD:?set BACKUP_CMD}"
DIR="${BACKUP_DIR:-/var/backups/app}"; KEEP="${BACKUP_KEEP:-14}"
mkdir -p "$DIR"; umask 077
OUT="$DIR/backup-$(date -u +%Y%m%dT%H%M%SZ).gz"
if [ -n "${BACKUP_RECIPIENT:-}" ] && command -v age >/dev/null; then
  bash -c "$BACKUP_CMD" | gzip | age -r "$BACKUP_RECIPIENT" > "$OUT.age"; OUT="$OUT.age"
else
  bash -c "$BACKUP_CMD" | gzip > "$OUT"; echo "! not encrypted — set BACKUP_RECIPIENT"
fi
test -s "$OUT" || { echo "✖ empty backup"; exit 1; }
ls -1t "$DIR"/backup-* | tail -n +"$((KEEP + 1))" | xargs -r rm -f
echo "✓ $OUT ($(du -h "$OUT" | cut -f1)) — remember: a backup counts only after a tested restore"
