#!/usr/bin/env bash
# Check a running copy of the site: every page in the sitemap, every internal link on those
# pages, and every external link. Exits non-zero when something does not answer.
#   scripts/check-site.sh                          # the public site
#   scripts/check-site.sh http://127.0.0.1:8787    # a local copy (pages are read from its own sitemap)
set -uo pipefail
base="${1:-https://research.iyulab.com}"
base="${base%/}"
site="https://research.iyulab.com"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
code() { curl -s -m 25 -o /dev/null -A "Mozilla/5.0 (site check)" -w '%{http_code}' "$@"; }
fail=0

curl -s -m 25 "$base/sitemap.xml" | grep -o '<loc>[^<]*</loc>' | sed 's/<[^>]*>//g' | sed "s#^$site#$base#" > "$tmp/pages"
pages=$(grep -c . "$tmp/pages" || true)
[ "$pages" -gt 0 ] || { echo "FAIL no pages in $base/sitemap.xml"; exit 1; }

: > "$tmp/links"
while read -r p; do
  c=$(curl -s -m 25 -o "$tmp/page" -w '%{http_code}' "$p")
  [ "$c" = 200 ] || { echo "FAIL $c page $p"; fail=1; }
  grep -o 'href="[^"#]*"' "$tmp/page" | sed 's/^href="//;s/"$//' >> "$tmp/links"
done < "$tmp/pages"
sort -u "$tmp/links" > "$tmp/uniq"

internal=0
while read -r l; do
  internal=$((internal + 1))
  c=$(code -L "$base$l")
  [ "$c" = 200 ] || { echo "FAIL $c internal $l"; fail=1; }
done < <(grep '^/' "$tmp/uniq")

external=0; warned=0
while read -r l; do
  external=$((external + 1))
  c=$(code -L "$l")
  case "$c" in
    2*) ;;
    *)
      # A registered DOI redirects even when its landing page refuses automated requests.
      if [[ "$l" == https://doi.org/* ]] && [[ "$(code "$l")" == 30* ]]; then
        echo "WARN $c landing page of registered DOI $l"; warned=$((warned + 1))
      else
        echo "FAIL $c external $l"; fail=1
      fi ;;
  esac
done < <(grep '^https\?://' "$tmp/uniq" | grep -v "^$site" | grep -v "^$base")

echo "pages $pages · internal links $internal · external links $external · warnings $warned"
[ "$fail" = 0 ] && echo "OK" || { echo "FAILED"; exit 1; }
