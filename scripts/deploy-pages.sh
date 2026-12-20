#!/usr/bin/env bash
# Build for the GitHub Pages project site (https://<user>.github.io/ayaasteya/) and
# force-push dist/ as the single commit of the `gh-pages` branch.
# Needs plan/ locally (images + content are built from it); CI has no plan/, so deploy runs here.
set -euo pipefail
cd "$(dirname "$0")/.."

BASE_PATH="${BASE_PATH:-/ayaasteya/}"
REMOTE="${REMOTE:-origin}"
REMOTE_URL="$(git remote get-url "$REMOTE")"

BASE_PATH="$BASE_PATH" npm run build
touch dist/.nojekyll

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -R dist/. "$tmp/"
git -C "$tmp" init -q -b gh-pages
git -C "$tmp" add -A
git -C "$tmp" -c user.name="$(git config user.name)" -c user.email="$(git config user.email)" \
  commit -q -m "deploy: $(git rev-parse --short HEAD) (base ${BASE_PATH})"
git -C "$tmp" push -f "$REMOTE_URL" gh-pages:gh-pages
echo "pushed gh-pages (base ${BASE_PATH})"
