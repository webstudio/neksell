#!/bin/bash
set -e
pnpm install --frozen-lockfile
pnpm --filter db push

# Back up the repo to GitHub (non-fatal: a GitHub outage or expired token
# must never block a merge; run the script manually to retry).
pnpm --filter @workspace/scripts run push-github || echo "WARNING: GitHub backup failed (non-fatal). Retry with: pnpm --filter @workspace/scripts run push-github"
