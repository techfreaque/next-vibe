#!/bin/bash
set -e

compose() { docker compose -f docker-compose.prod.yml "$@" 2>/dev/null; }
COMPOSE=compose

# The app service's image ref, read from the rendered config. NEVER use
# `config --images app | head -1`: compose also prints the images of the app's
# depends_on services (postgres) in random order. That once returned
# `next-vibe-postgres`, and the rollback below tagged the previous APP image as
# the postgres image; the next deploy's migrate run recreated prod-postgres on
# it and took the database down (incident 2026-11-28).
app_image_ref() {
  $COMPOSE config --format json | python3 -c '
import json, sys
print(json.load(sys.stdin)["services"]["app"].get("image", ""))
'
}
# A postgres image always sets PGDATA; the app image never does.
is_pg_image() {
  docker image inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$1" 2>/dev/null | grep -q '^PGDATA='
}

# DESTRUCTIVE: this is a DEPLOY/UPDATE script for a dedicated deploy box. It
# force-syncs the checkout to origin, DISCARDING any uncommitted local changes.
# Do NOT run it on a working tree you have edits in. Set NO_GIT_RESET=1 to skip.
if [ "${NO_GIT_RESET:-0}" != "1" ]; then
  git fetch origin
  git reset --hard origin/$(git rev-parse --abbrev-ref HEAD)
fi

ha_edge_enabled() {
  [ "${HA_EDGE_CANARY_REQUIRED:-0}" = 1 ] || [ -f /etc/ha-failover/ha.env ]
}
edge_canary() {
  if ha_edge_enabled; then
    bash scripts/ha-edge-canary.sh "$@"
  fi
}
APP_CONTAINER="${APP_CONTAINER_NAME:-next-vibe-app}"
previous_image=$(docker inspect -f '{{.Image}}' "$APP_CONTAINER" 2>/dev/null || true)
recovering_stopped_app=0
if [ "${HA_DRAIN_WAIT:-0}" = "1" ] &&
   [ "$(docker inspect -f '{{.State.Status}}' "$APP_CONTAINER" 2>/dev/null)" = exited ]; then
  # app-wait verifies both drain flags and the serving peer before recreation.
  # A failed candidate must never start an image that was stopped on purpose.
  recovering_stopped_app=1
elif [ -n "$previous_image" ]; then
  edge_canary --wait || { echo "Current HA edge failed preflight; stopping before recreate."; exit 1; }
fi

# Postgres is the SHARED primary (Server 2's app and standby use it too): an
# app deploy must never restart it. It used to be rebuilt + `up -d` on every
# deploy; after the build-cache prune at the end of the previous deploy the
# rebuild pulled newer apt packages, produced a new image and recreated
# prod-postgres mid-deploy (seen 2026-11-13 16:35 UTC). Now it is only
# (re)built when it is not running or when DEPLOY_POSTGRES=1 asks for a
# planned database image update.
PG_CONTAINER="${PG_CONTAINER_NAME:-prod-postgres}"
if [ "${DEPLOY_POSTGRES:-0}" = "1" ] || [ "$(docker inspect -f '{{.State.Running}}' "$PG_CONTAINER" 2>/dev/null)" != "true" ]; then
  # Build postgres image first (includes plv8 + pgvector via Dockerfile.postgres)
  $COMPOSE build postgres
  # Ensure postgres is running and healthy (restarts if image changed)
  $COMPOSE up -d postgres
else
  echo "Postgres $PG_CONTAINER running: left alone (DEPLOY_POSTGRES=1 rebuilds it)"
  # Refuse to deploy when the running DB or its compose service image is not a
  # real, matching postgres image (see scripts/pg-image-guard.sh).
  if [ -f scripts/pg-image-guard.sh ]; then
    PG_CONTAINER_NAME="$PG_CONTAINER" bash scripts/pg-image-guard.sh || { echo "ERROR: Postgres guard failed. Nothing was changed."; exit 1; }
  fi
fi
echo "Waiting for postgres..."
until $COMPOSE exec -T postgres pg_isready -U "${POSTGRES_USER:-postgres}" > /dev/null 2>&1; do
  sleep 1
done

# Pull the app image built + pushed elsewhere (see: vibe image-push) - this box no longer
# builds the app itself. Old container keeps running while the new image pulls.
# `vibe image-push --sshTarget=user@this-host` transfers the image directly (docker save |
# ssh | docker load) instead of a registry, so it's already present locally with no registry
# entry to pull from - pull failure there is expected, not fatal, as long as the image exists.
if [ "$recovering_stopped_app" = 0 ] && ! $COMPOSE pull app; then
  IMAGE_REF=$(app_image_ref)
  if [ -n "$IMAGE_REF" ] && docker image inspect "$IMAGE_REF" > /dev/null 2>&1; then
    echo "Pull failed, but $IMAGE_REF is already present locally (e.g. via 'vibe image-push --sshTarget=...') - continuing with it."
  else
    echo "ERROR: Failed to pull app image, and it's not present locally either."
    echo "  Run 'vibe image-push' first - push to a registry, or pass --sshTarget=user@$(hostname) to transfer it directly here."
    exit 1
  fi
fi

if [ "$recovering_stopped_app" = 1 ]; then
  IMAGE_REF=$(app_image_ref)
  candidate_image=$(docker image inspect -f '{{.Id}}' "${HA_NEW_IMAGE_REF:?Stopped app recovery requires the candidate image tag}")
  configured_image=$(docker image inspect -f '{{.Id}}' "$IMAGE_REF")
  if [ -z "$candidate_image" ] || [ "$candidate_image" != "$configured_image" ] ||
     [ "$candidate_image" = "$previous_image" ]; then
    echo "ERROR: stopped app recovery requires the transferred candidate image under the Compose app tag." >&2
    exit 1
  fi
fi

# Validate the candidate image's journal against the writer before running
# migration SQL. The preflight opens a read-only transaction.
if ! docker compose -f docker-compose.prod.yml run --rm --no-deps --pull never -T \
  --entrypoint bun app scripts/check-deploy-migrations.ts --allow-pending; then
  echo "ERROR: Candidate database migration check failed; keeping the running app."
  exit 1
fi

# Run migrations using the new image (separate one-off container, old app still serving)
# --no-deps: `run` otherwise (re)creates every depends_on service whose config
# or image drifted, including the shared prod Postgres. Postgres was verified
# running and ready above; redis/minio are not needed by migrate.
echo "Running migrations..."
if ! $COMPOSE run --rm --no-deps app \
  bun src/vibe/platforms/cli/vibe-runtime.ts migrate; then
  echo "ERROR: Migration failed! Old container is still running - prod is NOT down."
  echo "Fix the migration and re-run this script."
  exit 1
fi

# Archive the OUTGOING app container's logs to the host BEFORE recreate.
# Docker's json-file log lives under /var/lib/docker/containers/<id>/ and is
# DELETED when the container is recreated below, so without this every deploy
# wipes the prior container's 6-24h of history (this bit us triaging prod WS +
# auth 403 errors after a redeploy). Dumping `docker logs` to a host dir makes
# each outgoing container's history survive the swap. Non-fatal: a failure here
# never blocks the deploy. An archive is pruned once it is older than
# LOG_ARCHIVE_DAYS and not one of the newest LOG_ARCHIVE_KEEP.
LOG_ARCHIVE_DIR="${LOG_ARCHIVE_DIR:-$PWD/logs}"
LOG_ARCHIVE_KEEP="${LOG_ARCHIVE_KEEP:-30}"
LOG_ARCHIVE_DAYS="${LOG_ARCHIVE_DAYS:-14}"
archive_app_logs() {
  mkdir -p "$LOG_ARCHIVE_DIR" 2>/dev/null || { echo "  (log archive: cannot create $LOG_ARCHIVE_DIR, skipping)"; return 0; }
  if docker inspect "$APP_CONTAINER" >/dev/null 2>&1; then
    local ts out
    ts="$(date -u +%Y%m%d-%H%M%S)"
    out="$LOG_ARCHIVE_DIR/app-${ts}.log"
    echo "Archiving outgoing app logs to ${out} ..."
    {
      printf '# archived_at=%s container=%s\n' "$(date -u +%FT%TZ)" "$APP_CONTAINER"
      docker inspect --format '# started_at={{.State.StartedAt}} status={{.State.Status}} restart_count={{.RestartCount}} oom_killed={{.State.OOMKilled}} exit_code={{.State.ExitCode}} revision={{index .Config.Labels "org.opencontainers.image.revision"}}' "$APP_CONTAINER" \
        || printf '# container state capture failed\n'
      docker logs --timestamps "$APP_CONTAINER" || printf '# container log capture failed\n'
    } > "$out" 2>&1 || echo "  (log archive: write failed, continuing)"
    gzip -f "$out" 2>/dev/null || true
    chmod 600 "$out" "$out.gz" 2>/dev/null || true
    # Several deploys a day would push a week of history out of a plain count.
    ls -1t "$LOG_ARCHIVE_DIR"/app-*.log.gz "$LOG_ARCHIVE_DIR"/app-*.log 2>/dev/null \
      | tail -n +$((LOG_ARCHIVE_KEEP + 1)) \
      | xargs -r -I{} find {} -mtime +"$LOG_ARCHIVE_DAYS" -delete 2>/dev/null || true
  else
    echo "  (log archive: no running $APP_CONTAINER yet, nothing to archive)"
  fi
}
# Drain-based rolling deploy (vibe image-push, HA): this node is already out
# of rotation (Caddy sends new requests to the peer, DNS dropped it); wait for
# its in-flight AI runs / tasks to finish and move its WebSocket clients to
# the peer before the recreate. The wait lasts while that work progresses:
# HA_DRAIN_STALL (s without progress = stuck, fail fast) and HA_DRAIN_MAX_WAIT
# (ceiling) bound it, see scripts/ha-drain-policy.py.
if [ "${HA_DRAIN_WAIT:-0}" = "1" ]; then
  if ! bash scripts/ha-node-drain.sh app-wait; then
    bash scripts/ha-node-drain.sh app-undrain || true
    echo "Drain did not complete; keeping the running app." >&2
    exit 1
  fi
fi

archive_app_logs

if ha_edge_enabled && [ -n "$previous_image" ] && [ -n "${HA_NEW_IMAGE_REF:-}" ] && [ "${HA_DRAIN_WAIT:-0}" != 1 ]; then
  bash scripts/ha-node-drain.sh stage-assets "$HA_NEW_IMAGE_REF"
fi

# Give the host collector the exact replacement pair once the canary passes.
replacement_receipt="$LOG_ARCHIVE_DIR/.app-replacement"
replaced_container=""
if (umask 077; touch "$replacement_receipt") && { exec 9>>"$replacement_receipt"; } && flock -x 9; then
  replaced_container=$(docker inspect -f '{{.Id}}' "$APP_CONTAINER" 2>/dev/null || true)
fi

# Swap: bring up new app container (replaces old one).
# --force-recreate is REQUIRED here: the app image is pinned to a fixed tag
# (":latest") and transferred directly via `docker load` (vibe image-push),
# not pulled from a registry compose can diff by digest - `up -d` alone sees
# no service-config change and leaves the OLD container running unchanged
# even though a brand new image was just loaded under the same tag. Without
# this flag every deploy "succeeds" (waits for /, gets 200 from the still-
# running old container) while silently shipping nothing.
# --no-deps: never recreate the shared postgres/redis/minio with the app.
echo "Starting new app container..."
IMAGE_REF=$(app_image_ref)
if [ -n "$previous_image" ] && [ -n "$IMAGE_REF" ]; then
  next_image=$(docker image inspect -f '{{.Id}}' "$IMAGE_REF")
  if [ "$previous_image" != "$next_image" ]; then
    if is_pg_image "$previous_image" || is_pg_image "$IMAGE_REF"; then
      echo "ERROR: refusing to tag a postgres image as the app rollback."
      exit 1
    fi
    docker tag "$previous_image" "${IMAGE_REF%:*}:rollback"
  fi
fi

# Wait for the new container to be healthy (up to 180s)
# Check from the host via the mapped port - not inside the container.
# The app runs a Bun proxy on port 3000 which proxies to Next.js on 3100 internally;
# only the host-side port reliably reflects when both layers are ready.
echo "Waiting for new app to respond..."
wait_app_healthy() {
  local tries=0
  until curl -sf --max-time 3 http://localhost:3000 > /dev/null 2>&1; do
    # Bail early if container has already exited
    STATUS=$($COMPOSE ps -q app | xargs docker inspect --format='{{.State.Status}}' 2>/dev/null || echo "missing")
    if [ "$STATUS" = "exited" ] || [ "$STATUS" = "missing" ]; then
      echo "ERROR: App container exited during startup."
      return 1
    fi
    tries=$((tries + 1))
    if [ "$tries" -ge 90 ]; then
      echo "ERROR: New app not responding after 180s."
      return 1
    fi
    sleep 2
  done
  edge_canary --wait
}
if [ "${HA_DRAIN_WAIT:-0}" = 1 ] && [ -n "${HA_ROLLOUT_TOKEN:-}" ] && [ "$recovering_stopped_app" = 0 ]; then
  bash scripts/ha-node-drain.sh require-serving-peer || exit 1
fi
if ! { $COMPOSE up -d --no-deps --force-recreate app && wait_app_healthy &&
  { ! ha_edge_enabled || [ -z "${HA_NEW_IMAGE_REF:-}" ] || bash scripts/ha-node-drain.sh stage-running-assets; }; }; then
  docker logs --tail=50 "$APP_CONTAINER" 2>&1 || true
  # Roll back to the image that ran before this deploy (image-push points
  # :rollback at the previous :latest before loading the new one).
  IMAGE_REF=$(app_image_ref)
  ROLLBACK_REF="${IMAGE_REF%:*}:rollback"
  ROLLBACK_REF=${previous_image:-$ROLLBACK_REF}
  # Never re-tag anything that is (or would become) a postgres image.
  if [ -n "$IMAGE_REF" ] && { is_pg_image "$IMAGE_REF" || is_pg_image "$ROLLBACK_REF"; }; then
    echo "ERROR: rollback target $IMAGE_REF resolves to a postgres image; refusing to re-tag it."
    IMAGE_REF=""
  fi
  if [ "$recovering_stopped_app" = 0 ] && [ "${HA_NO_ROLLBACK:-0}" != "1" ] && [ -n "$IMAGE_REF" ] && docker image inspect "$ROLLBACK_REF" > /dev/null 2>&1; then
    if [ -n "${HA_ROLLOUT_TOKEN:-}" ] && bash scripts/ha-node-drain.sh local-probe &&
       ! bash scripts/ha-node-drain.sh require-serving-peer; then
      echo "ERROR: keeping the ready app running because the peer cannot take traffic."
      exit 1
    fi
    echo "Rolling back: $ROLLBACK_REF -> $IMAGE_REF"
    docker tag "$ROLLBACK_REF" "$IMAGE_REF"
    $COMPOSE up -d --no-deps --force-recreate app
    if wait_app_healthy; then
      echo "ERROR: new image unhealthy; ROLLED BACK, app healthy on the previous image."
    else
      echo "ERROR: new image unhealthy AND the rollback is unhealthy. Check: docker logs $APP_CONTAINER"
    fi
  fi
  exit 1
fi

if [ -n "$replaced_container" ]; then
  replacement=$(docker inspect -f '{{.Id}}' "$APP_CONTAINER" 2>/dev/null || true)
  if [ -n "$replacement" ] && [ "$replacement" != "$replaced_container" ]; then
    printf '%s\t%s\n' "$replaced_container" "$replacement" > "$replacement_receipt" || true
  fi
fi
echo "Deployment successful - new app is responding."

