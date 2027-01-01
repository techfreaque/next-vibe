#!/bin/bash
# ============================================================================
# deploy-site.sh: a website beside the home site, in its own folder on Server 2
# (ha/README.md "A website of its own beside the home site").
#
#   SITE=shop SITE_NEW_IMAGE=<ref> bash deploy-site.sh   release (vibe image-push --site=shop)
#   SITE=shop bash deploy-site.sh                        recreate on the running image
#   SITE=shop SITE_DB=<host:port>[@<docker network>] bash deploy-site.sh
#                                                        follow the database, then recreate
#
# A release migrates the site's own database first, as its own role. Red there
# or no answer afterwards: the old image keeps running or comes back, exit 1.
# Nothing here touches the home site. Needs .env.site (mode 600) in this folder.
# ============================================================================
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"
: "${SITE:?set SITE}"
[[ "$SITE" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "bad SITE"; exit 2; }
APP="$SITE-app"
IMAGE="${DOCKER_IMAGE_NAME:-ghcr.io/techfreaque/next-vibe-app}"
log() { printf '%s [site %s] %s\n' "$(date -u +%H:%M:%S)" "$SITE" "$*"; }
[ -f .env.site ] || { log "no .env.site"; exit 1; }
# One run at a time: a failover can want the same container as a release.
exec 9> .deploy.lock
flock -w 900 9 || { log "another run holds the lock"; exit 1; }

# The database address survives releases, so a release after a failover stays on it.
if [ -n "${SITE_DB:-}" ]; then
  [[ "$SITE_DB" =~ ^[A-Za-z0-9.-]+:[0-9]+(@[A-Za-z0-9_.-]+)?$ ]] || { log "bad SITE_DB"; exit 2; }
  printf '%s\n' "$SITE_DB" > .database.new && mv .database.new .database
fi
[ -s .database ] || { log "no .database: run once with SITE_DB=<host:port>"; exit 1; }
database="$(cat .database)"
export SITE SITE_IMAGE="$IMAGE:$SITE" SITE_DB_ADDRESS="${database%%@*}"
files=(-f docker-compose.site.yml)
if [[ "$database" == *@* ]]; then
  # The promoted database has no port outside its own network.
  cat > docker-compose.site-database.yml <<EOF
services: { site: { networks: [caddy_internal, database] } }
networks: { database: { external: true, name: "${database#*@}" } }
EOF
  files+=(-f docker-compose.site-database.yml)
fi
compose() { docker compose -p "$SITE" --env-file .env.site "${files[@]}" "$@"; }
compose config -q
address="$(compose config --format json | python3 -c '
import json, sys
site = json.load(sys.stdin)["services"]["site"]
port = site["ports"][0]
print("http://%s:%s%s" % (port["host_ip"], port["published"], site["labels"]["health-path"]))')"

healthy() {
  local tries=0
  until [ "$(curl -s --noproxy '*' -o /dev/null -w '%{http_code}' --max-time 5 "$address" || true)" = 200 ]; do
    [ "$(docker inspect -f '{{.State.Status}}' "$APP" 2>/dev/null)" = running ] || { log "container stopped"; return 1; }
    tries=$((tries + 1)); [ "$tries" -lt "${SITE_HEALTH_TRIES:-90}" ] || { log "no 200 from $address"; return 1; }
    sleep 2
  done
}

previous="$(docker inspect -f '{{.Image}}' "$APP" 2>/dev/null || true)"
if [ -n "${SITE_NEW_IMAGE:-}" ]; then
  docker image inspect "$SITE_NEW_IMAGE" >/dev/null
  built_for="$(docker image inspect -f '{{index .Config.Labels "io.next-vibe.image-push.site"}}' "$SITE_NEW_IMAGE")"
  [ "$built_for" = "$SITE" ] || { log "$SITE_NEW_IMAGE holds the site '$built_for'"; exit 1; }
  once() { SITE_IMAGE="$SITE_NEW_IMAGE" compose run --rm --no-deps --pull never -T site bun src/vibe/platforms/cli/vibe-runtime.ts "$@" < /dev/null; }
  log "migrating the database of this site"
  once migrate || { log "migration failed; the running release stays"; exit 1; }
  once seed --environment=prod || { log "seeds failed; the running release stays"; exit 1; }
  if [ -n "$previous" ]; then docker tag "$previous" "$SITE_IMAGE-rollback"; fi
  docker tag "$SITE_NEW_IMAGE" "$SITE_IMAGE"
fi

log "recreating $APP"
if compose up -d --no-build --pull never --force-recreate site && healthy; then
  log "OK: $address answers 200"
  exit 0
fi
compose logs --tail=60 site || true
if [ -n "${SITE_NEW_IMAGE:-}" ] && [ -n "$previous" ]; then
  log "the new image does not answer: back to the previous one"
  docker tag "$previous" "$SITE_IMAGE"
  if compose up -d --no-build --pull never --force-recreate site && healthy; then
    log "the previous release answers again"
  else
    log "ERROR: the previous release does not answer either"
  fi
fi
exit 1
