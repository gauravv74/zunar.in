#!/usr/bin/env bash
# Pulls the latest main from GitHub when it changed. Run every minute by zunar-deploy.timer.
# Restarts the order API (zunar-api) when server/ changed.
set -euo pipefail
cd /var/www/zunar
git fetch --quiet origin main
OLD=$(git rev-parse HEAD)
if [ "$OLD" != "$(git rev-parse origin/main)" ]; then
  git reset --quiet --hard origin/main
  echo "$(date -Is) deployed $(git log -1 --format='%h %s')"
  if ! git diff --quiet "$OLD" HEAD -- server/; then
    sudo -n systemctl restart zunar-api && echo "$(date -Is) restarted zunar-api"
  fi
fi
