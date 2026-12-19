#!/usr/bin/env bash
# Fail when text about to be published names something only an insider can look up
# (a ticket id, a working-document path, an absolute local path).
#   scripts/check-text.sh            # tracked text + messages of commits not yet on the upstream branch
# Extra patterns (one PCRE per line) are read from the file named by TEXT_PATTERNS_FILE, if set.
# The rules themselves live in the organisation's shared scanner, fetched at a pinned commit.
set -euo pipefail
cd "$(dirname "$0")/.."
SCANNER_SHA="a42931da129ca3945a65dd263bac85376db164a3"
cache="node_modules/.cache/text-scan"
scanner="$cache/scan-$SCANNER_SHA.sh"
if [ ! -s "$scanner" ]; then
  mkdir -p "$cache"
  curl -fsSL "https://raw.githubusercontent.com/iyulab/dotnet-ci-actions/$SCANNER_SHA/internal-token-scan/scan.sh" -o "$scanner.tmp"
  mv "$scanner.tmp" "$scanner"
fi
extra=""
if [ -n "${TEXT_PATTERNS_FILE:-}" ]; then
  extra="$(grep -v '^[[:space:]]*\(#\|$\)' "$TEXT_PATTERNS_FILE" || true)"
else
  echo "note: TEXT_PATTERNS_FILE is not set; built-in rules only." >&2
fi
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# 1. Tracked files, as they are committed. Nothing is pruned: everything in the archive is published.
mkdir "$work/tree"
git archive HEAD | tar -x -C "$work/tree"
SCAN_PATH="$work/tree" SCAN_EXTRA_PATTERNS="$extra" \
  SCAN_EXTENSIONS="astro,css,js,json,jsonc,md,mjs,py,sh,svg,ts,txt,xml,yml,yaml" \
  SCAN_INCLUDE_NAMES="_headers,.gitignore,.gitattributes" \
  SCAN_EXCLUDE_DIRS="" \
  bash "$scanner"

# 2. Messages of the commits the upstream branch does not have yet.
if range="$(git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>/dev/null)"; then
  if [ "$(git rev-list --count "$range..HEAD")" -eq 0 ]; then
    echo "No unpushed commit messages to check."
  else
    mkdir "$work/log"
    git log --format='%H%n%B' "$range..HEAD" > "$work/log/messages.txt"
    SCAN_PATH="$work/log" SCAN_EXTRA_PATTERNS="$extra" SCAN_EXTENSIONS="txt" SCAN_INCLUDE_NAMES="" \
      SCAN_MIN_FILES=0 SCAN_MUST_CONTAIN="messages.txt" \
      bash "$scanner"
  fi
else
  echo "note: no upstream branch; commit messages not checked." >&2
fi
echo "OK"
