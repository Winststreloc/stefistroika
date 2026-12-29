#!/usr/bin/env bash
set -euo pipefail

: "${FTP_DEPLOY_HOST:?Missing GitHub secret FTP_DEPLOY_HOST}"
: "${FTP_DEPLOY_USERNAME:?Missing GitHub secret FTP_DEPLOY_USERNAME}"
: "${FTP_DEPLOY_PASSWORD:?Missing GitHub secret FTP_DEPLOY_PASSWORD}"

port="${FTP_DEPLOY_PORT:-21}"
site_url="https://stefistroika.by"
ftp_hostname="vh161.hoster.by"
probe="${GITHUB_RUN_ID:-local}-${GITHUB_RUN_ATTEMPT:-1}"

if [[ ! "$FTP_DEPLOY_HOST" =~ ^[A-Za-z0-9][A-Za-z0-9.-]*$ ]]; then
  echo "FTP_DEPLOY_HOST must contain the FTP hostname without a scheme, port or path." >&2
  exit 1
fi
if [[ ! "$port" =~ ^[0-9]{1,5}$ ]] || (( 10#$port < 1 || 10#$port > 65535 )); then
  echo "Invalid FTP port." >&2
  exit 1
fi
if [[ "$FTP_DEPLOY_HOST" != "$ftp_hostname" ]]; then
  # Allow the account's IPv4 address as well as the verified certificate name.
  if ! getent ahostsv4 "$ftp_hostname" | awk -v host="$FTP_DEPLOY_HOST" '$1 == host { found=1 } END { exit !found }'; then
    echo "Use a single FTP host: vh161.hoster.by or its IPv4 address." >&2
    exit 1
  fi
fi

test -f dist/index.html
test -f dist/.htaccess
test -f dist/api/lead.php
test -f dist/sitemap-index.xml
test -f dist/sitemap-images.xml
test -d dist/_astro
test ! -f dist/lead.config.php

scratch="$(mktemp -d)"
trap 'rm -rf -- "$scratch"' EXIT

# The hosting server uses a self-signed certificate. The checked-in public
# certificate is its pinned trust anchor. Verify both the chain and hostname.
certificate="$(realpath scripts/hoster-ftps-ca.pem)"
cat > "$scratch/lftp.conf" <<LFTP
set cmd:fail-exit yes
set ftp:ssl-force yes
set ftp:ssl-protect-data yes
set ftp:ssl-protect-list yes
set ssl:verify-certificate yes
set ssl:check-hostname yes
set ssl:ca-file "$certificate"
set ftp:list-options -a
set net:timeout 30
set net:max-retries 2
set xfer:use-temp-file yes
LFTP

export LFTP_PASSWORD="$FTP_DEPLOY_PASSWORD"
ftp() {
  lftp --norc --rcfile "$scratch/lftp.conf" --user "$FTP_DEPLOY_USERNAME" --env-password -p "$port" "ftp://$ftp_hostname"
}

fetch_public() {
  local url="$1"
  local output="$2"
  curl --fail --silent --show-error --retry 3 --connect-timeout 10 --max-time 30 \
    --header 'Cache-Control: no-cache' --header 'Accept-Encoding: identity' \
    "$url" --output "$output"
}

# The FTP account must be rooted at the existing public dist directory.
# A matching live homepage and sitemap guard against deploying to a parent
# directory or to an unrelated website.
echo "Checking FTPS connection and website directory..."
mkdir -p "$scratch/remote/api"
ftp <<LFTP
get /index.html -o "$scratch/remote/index.html"
get /.htaccess -o "$scratch/remote/.htaccess"
get /sitemap-index.xml -o "$scratch/remote/sitemap-index.xml"
get /sitemap-0.xml -o "$scratch/remote/sitemap-0.xml"
get /api/lead.php -o "$scratch/remote/api/lead.php"
cls -1 -a / > "$scratch/remote-list.txt"
bye
LFTP

fetch_public "$site_url/?deploy_check=$probe" "$scratch/live-index.html"
fetch_public "$site_url/sitemap-index.xml?deploy_check=$probe" "$scratch/live-sitemap.xml"
if ! cmp -s "$scratch/remote/index.html" "$scratch/live-index.html" ||
   ! cmp -s "$scratch/remote/sitemap-index.xml" "$scratch/live-sitemap.xml"; then
  echo "FTP root does not match the live website. Check the FTP user's home directory." >&2
  exit 1
fi

# Read the checksums saved after the last successful publication. On the first
# incremental deployment, try the previous successful Actions build archive.
if grep -Eq '(^|/)\.stefistroika-deploy\.json$' "$scratch/remote-list.txt"; then
  ftp <<LFTP
get /.stefistroika-deploy.json -o "$scratch/remote-state.json"
bye
LFTP
else
  if [[ -n "${GH_TOKEN:-}" && -n "${GITHUB_REPOSITORY:-}" ]]; then
    previous_run="$(gh run list --repo "$GITHUB_REPOSITORY" --workflow site.yml --branch main --status success --limit 1 --json databaseId --jq '.[0].databaseId' || true)"
    if [[ -n "$previous_run" && "$previous_run" != "null" ]]; then
      gh run download "$previous_run" --repo "$GITHUB_REPOSITORY" --name stefistroika-update --dir "$scratch/previous-artifact" || echo "Previous build archive unavailable."
    fi
  fi
fi

python3 scripts/deploy_plan.py dist "$scratch"

# Save the pending state first so a failed run can safely resynchronize.
needs_update=false
if [[ -d "$scratch/assets" || -d "$scratch/pages" || -f "$scratch/delete.lftp" ]] ||
   ! cmp -s "$scratch/remote-state.json" "$scratch/final-state.json"; then
  needs_update=true
  ftp <<LFTP
put "$scratch/pending-state.json" -o /.stefistroika-deploy.json
bye
LFTP
fi

# Upload only files with changed contents. Hashed assets come before pages.
if [[ -d "$scratch/assets/_astro" ]]; then
  ftp <<LFTP
mirror --reverse --overwrite --no-perms --transfer-all --parallel=2 "$scratch/assets/_astro/" /_astro
bye
LFTP
fi
if [[ -d "$scratch/pages" ]]; then
  ftp <<LFTP
mirror --reverse --overwrite --no-perms --transfer-all --parallel=2 "$scratch/pages/" /
bye
LFTP
fi

echo "Checking published website..."
fetch_public "$site_url/?deploy_check=${probe}-after" "$scratch/published-index.html"
fetch_public "$site_url/sitemap-0.xml?deploy_check=${probe}-after" "$scratch/published-sitemap.xml"
cmp "$scratch/published-index.html" dist/index.html
cmp "$scratch/published-sitemap.xml" dist/sitemap-0.xml

# Delete obsolete files and commit the new checksums only after verification.
if [[ -f "$scratch/delete.lftp" ]]; then
  ftp < "$scratch/delete.lftp"
fi

if [[ "$needs_update" == true ]]; then
  ftp <<LFTP
put "$scratch/final-state.json" -o /.stefistroika-deploy.json
bye
LFTP
fi

echo "Website deployment verified."
