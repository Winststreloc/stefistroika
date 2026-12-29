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
ftp <<LFTP
get /index.html -o "$scratch/remote-index.html"
get /sitemap-index.xml -o "$scratch/remote-sitemap.xml"
get /api/lead.php -o "$scratch/remote-lead.php"
bye
LFTP

fetch_public "$site_url/?deploy_check=$probe" "$scratch/live-index.html"
fetch_public "$site_url/sitemap-index.xml?deploy_check=$probe" "$scratch/live-sitemap.xml"
if ! cmp -s "$scratch/remote-index.html" "$scratch/live-index.html" ||
   ! cmp -s "$scratch/remote-sitemap.xml" "$scratch/live-sitemap.xml"; then
  echo "FTP root does not match the live website. Check the FTP user's home directory." >&2
  exit 1
fi

# Upload hashed assets first so new HTML can reference them immediately.
echo "Uploading website assets and pages..."
ftp <<'LFTP'
mirror --reverse --overwrite --no-perms --parallel=2 dist/_astro/ /_astro
mirror --reverse --delete --overwrite --no-perms --transfer-all --parallel=2 --exclude-glob "_astro/" --exclude-glob ".well-known/" --exclude-glob "google*.html" --exclude-glob "yandex*.html" --exclude-glob "lead.config.php" dist/ /
bye
LFTP

echo "Checking published website..."
fetch_public "$site_url/?deploy_check=${probe}-after" "$scratch/published-index.html"
fetch_public "$site_url/sitemap-0.xml?deploy_check=${probe}-after" "$scratch/published-sitemap.xml"
cmp "$scratch/published-index.html" dist/index.html
cmp "$scratch/published-sitemap.xml" dist/sitemap-0.xml

# Clean obsolete hashed assets only after the new public HTML is confirmed.
ftp <<'LFTP'
mirror --reverse --delete --overwrite --no-perms --parallel=2 dist/_astro/ /_astro
bye
LFTP

echo "Website deployment verified."
