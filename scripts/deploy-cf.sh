#!/usr/bin/env bash
# Deploy dist/ to Cloudflare Pages (project: loan-shield).
# Needs a token in .cf-token (or CLOUDFLARE_API_TOKEN in the environment).
# Optional: .cf-account with the account id, if the token covers several accounts.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] && [ -f .cf-token ]; then
  CLOUDFLARE_API_TOKEN="$(tr -d '[:space:]' < .cf-token)"
fi
if [ -z "${CLOUDFLARE_ACCOUNT_ID:-}" ] && [ -f .cf-account ]; then
  CLOUDFLARE_ACCOUNT_ID="$(tr -d '[:space:]' < .cf-account)"
fi
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "No token found. Paste one into .cf-token (see HANDOFF.md)." >&2
  exit 1
fi
export CLOUDFLARE_API_TOKEN
[ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ] && export CLOUDFLARE_ACCOUNT_ID

npm run build
./node_modules/.bin/wrangler pages deploy dist \
  --project-name loan-shield \
  --branch main \
  --commit-dirty=true
