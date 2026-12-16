#!/usr/bin/env bash
# Pulls the latest main from GitHub when it changed. Run every minute by zunar-deploy.timer.
set -euo pipefail
cd /var/www/zunar
git fetch --quiet origin main
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  git reset --quiet --hard origin/main
  echo "$(date -Is) deployed $(git log -1 --format='%h %s')"
fi
