#!/usr/bin/env bash
# Rotate Nginx's request and error logs, and delete them after 14 days (owner decision, D-092). Nginx is the only
# service that logs client addresses; the other containers' logs hold none and are capped by size (D-091).
#
# Run it once a day from the host's cron (docs/DEPLOYMENT.md "Logs"), for example at midnight:
#   0 0 * * * cd /srv/RedList-backent && scripts/rotate-logs.sh >> /var/log/wildward-rotate.log 2>&1
#   ENV_FILE=deploy/.env.rehearsal scripts/rotate-logs.sh     uses another env file (a local rehearsal)
#   LOG_KEEP_DAYS=7 scripts/rotate-logs.sh                    keeps fewer days
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
export ENV_FILE="${ENV_FILE:-$root/deploy/.env.prod}"
case "$ENV_FILE" in /*) ;; *) ENV_FILE="$(pwd)/$ENV_FILE" ;; esac
keep="${LOG_KEEP_DAYS:-14}"
case "$keep" in '' | *[!0-9]* | 0 | 1) echo "LOG_KEEP_DAYS must be a whole number of days, at least 2" >&2; exit 2 ;; esac

# Each run starts a new file, so a rotated file holds at most one day. It is deleted once it was last written more
# than keep-1 days ago (less an hour, so a run a few seconds early still counts): no line is kept longer than keep days.
"$root/deploy/compose.sh" exec -T -e KEEP_MINUTES="$(( (keep - 1) * 1440 - 60 ))" nginx sh -eu -c '
  cd /var/log/wildward
  stamp="$(date -u +%Y%m%dT%H%M%SZ)"
  for f in access error; do
    if [ -s "$f.log" ]; then mv "$f.log" "$f-$stamp.log"; fi
  done
  nginx -s reopen
  find . -type f -name "*-*.log" -mmin +"$KEEP_MINUTES" -print -delete | sed "s#^./#deleted #"
  echo "rotated at $stamp; kept: $(ls -1 | wc -l) files"
'
