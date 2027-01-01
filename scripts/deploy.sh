#!/usr/bin/env bash
# Build locally and upload the static assets to Cloudflare.
#   scripts/deploy.sh preview   # all entries, to the access-protected preview
#   scripts/deploy.sh public    # approved entries only
set -euo pipefail
cd "$(dirname "$0")/.."
target="${1:-}"
WRANGLER="npx -y wrangler@4"
case "$target" in
  preview)
    npm run build:preview
    $WRANGLER deploy --config wrangler.preview.jsonc
    ;;
  public)
    if [ -n "$(git status --porcelain)" ]; then
      echo "Working tree is not clean; commit before a public deploy." >&2
      exit 1
    fi
    bash scripts/check-text.sh
    npm run check
    npm test
    npm run build
    $WRANGLER deploy --config wrangler.jsonc
    ;;
  *)
    echo "usage: scripts/deploy.sh preview|public" >&2
    exit 2
    ;;
esac
