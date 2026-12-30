#!/bin/bash
# ============================================================================
# deploy-ha-node.sh — roll the unbottled app on a SECONDARY HA node (Server 2).
#
# Called by `vibe image-push` AFTER Server 1 (primary: migrations + task runner)
# deployed healthy. image-push has already:
#   - loaded the candidate image on this box without moving its active tag;
#   - optionally dropped Server 1's current .env at .env.from-s1.
#
# Steps: merge .env (S1 identity + this node's infra overrides) -> [drain wait,
# HA_DRAIN_WAIT=1: scripts/ha-node-drain.sh app-wait] -> archive logs ->
# recreate the app (SIGTERM stream drain via stop_grace_period) -> health
# wait -> on failure roll back to :${IMAGE_TAG}-rollback and exit 1.
# While this node's app is down, this box's Caddy serves example.com from
# Server 1 over WireGuard (lb_policy first), so the roll is uninterrupted.
#
# Runs from /opt/next-vibe (image-push cds there). Never touches the co-hosted site.
# ============================================================================
set -euo pipefail

node_env="${HA_NODE_ENV:-/etc/ha-failover/ha.env}"
if [ -f "$node_env" ]; then
  set -a
  . "$node_env"
  set +a
fi
PROJECT="${HA_COMPOSE_PROJECT:-next-vibe-ha}"
APP="${HA_APP_CONTAINER:-next-vibe-app-ha}"
IMAGE_NAME="${DOCKER_IMAGE_NAME:-ghcr.io/techfreaque/next-vibe-app}"
IMAGE_TAG="${HA_IMAGE_TAG:-ha}"
ROLLBACK_TAG="${IMAGE_TAG}-rollback"
HEALTH_URL="${HA_HEALTH_URL:-${HA_APP_LOCAL_URL:-http://127.0.0.1:3100}/robots.txt}"
LOG_ARCHIVE_DIR="${LOG_ARCHIVE_DIR:-$PWD/logs}"
# shellcheck disable=SC2206
FILES=(${HA_COMPOSE_FILES:--f docker-compose.prod.yml -f docker-compose.standalone.yml -f docker-compose.s2-ha.yml})

log() { printf '%s [ha-node] %s\n' "$(date -u +%H:%M:%S)" "$*"; }
compose() { docker compose -p "$PROJECT" --env-file .env "${FILES[@]}" "$@"; }

# A promotion can recreate the same image with the peer fenced and a planned
# admission pause. The promotion controller runs its own writer/edge checks.
edge_canary() {
  if [ "${HA_NO_ROLLBACK:-0}" = 1 ] && [ -z "${HA_NEW_IMAGE_REF:-}" ]; then return 0; fi
  bash scripts/ha-edge-canary.sh "$@"
}
previous_image=$(docker inspect -f '{{.Image}}' "$APP" 2>/dev/null || true)
independent_drain=0
owned_drain=0
recovering_stopped_app=0
if [ "${HA_NODE:-}" = s2 ] && [ -n "${HA_NEW_IMAGE_REF:-}" ] && [ -n "$previous_image" ]; then
  state=$(docker inspect -f '{{.State.Status}}' "$APP")
  if [ "$state" = exited ] || [ "$state" = dead ]; then
    recovering_stopped_app=1
  elif [ "${HA_DRAIN_WAIT:-0}" != 1 ]; then
    bash scripts/ha-node-drain.sh require-serving-peer
    independent_drain=1
  fi
fi
if [ -n "$previous_image" ] && [ "$recovering_stopped_app" = 0 ]; then
  edge_canary --wait || { log "current edge failed preflight; stopping before recreate"; exit 1; }
fi

# 1. Env: Server 1's .env is the source of truth for identity/keys/URLs.
if [ -f .env.from-s1 ]; then
  if [ -f ha/scripts/merge-env.py ] && [ -f .ha-database-url ]; then
    OVR=(); [ -f .ha-overrides ] && OVR=(.ha-overrides)
    python3 ha/scripts/merge-env.py .env.from-s1 .env .env.next .ha-database-url "${OVR[@]}"
    chmod 600 .env.next
    # The node keeps one copy: the last .env that differed from the current one,
    # which is what a rollback needs. A repeated deploy does not replace it.
    if ! cmp -s .env .env.next; then
      env_backup=".env.bak.deploy-$(date -u +%Y%m%d%H%M%S)"
      install -m 600 .env "$env_backup"
      find . -maxdepth 1 -type f -name '.env.bak.deploy-*' ! -name "$env_backup" -delete
    fi
    mv .env.next .env
    log "env merged from Server 1"
  else
    log "WARN: .env.from-s1 present but merge-env.py or .ha-database-url missing; keeping current .env"
  fi
  rm -f .env.from-s1
fi

# 2. Validate and stage the freshly loaded image (HA_NEW_IMAGE_REF, set by
#    image-push). The tags move at the point of replacement.
# Read the app service image from the rendered config: `config --images app`
# also lists depends_on images in random order.
read -r REF DB_SETUP < <(compose config --format json | python3 -c '
import json, sys
app = json.load(sys.stdin)["services"]["app"]
print(app["image"], "--db-setup=true" in app.get("command", []))
')
[ "$REF" = "${IMAGE_NAME}:${IMAGE_TAG}" ] || { log "ERROR: compose resolves app image to '$REF', expected ${IMAGE_NAME}:${IMAGE_TAG}"; exit 1; }
if [ -n "${HA_NEW_IMAGE_REF:-}" ]; then
  [ "$IMAGE_TAG" != latest ] || { log "ERROR: secondary deploy requires a dedicated image tag"; exit 1; }
  next_image=$(docker image inspect -f '{{.Id}}' "$HA_NEW_IMAGE_REF") || { log "ERROR: $HA_NEW_IMAGE_REF not loaded"; exit 1; }
  # Standbys require every migration to have run. If this node owns schema
  # setup, the candidate may still have pending migrations in journal order.
  migration_args=()
  if [ "$DB_SETUP" = True ]; then
    migration_args+=(--allow-pending)
  fi
  if ! DOCKER_IMAGE_NAME="${HA_NEW_IMAGE_REF%:*}" DOCKER_IMAGE_TAG="${HA_NEW_IMAGE_REF##*:}" \
    compose run --rm --no-deps --pull never -T --entrypoint bun app scripts/check-deploy-migrations.ts "${migration_args[@]}"; then
    log "ERROR: candidate database migration check failed; keeping the running app"
    exit 1
  fi
  # Publish on the local edge even when prepareDrain is bypassed. The peer
  # serves this exact release from our cache over its existing asset relay.
  if [ -n "$previous_image" ] && [ "${HA_DRAIN_WAIT:-0}" != 1 ]; then
    bash scripts/ha-node-drain.sh stage-assets "$HA_NEW_IMAGE_REF"
  fi
  if [ "$independent_drain" = 1 ]; then
    if ! bash scripts/ha-node-drain.sh edge-drained; then
      owned_drain=1
    fi
    bash scripts/ha-node-drain.sh replacement-drain
  fi
else
  docker image inspect "$REF" >/dev/null
fi

archive_logs() {
  bash scripts/ha-node-drain.sh archive-app || log "WARN: could not archive outgoing app logs"
}

health_wait() {
  local tries=0
  until [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "$HEALTH_URL" || true)" = "200" ]; do
    local st; st="$(docker inspect -f '{{.State.Status}}' "$APP" 2>/dev/null || echo missing)"
    if [ "$st" = "exited" ] || [ "$st" = "missing" ]; then log "app container $st"; return 1; fi
    tries=$((tries + 1)); [ "$tries" -ge 90 ] && { log "no 200 from $HEALTH_URL after 180s"; return 1; }
    sleep 2
  done
  edge_canary --wait
}

# 4. Roll. Drain-based deploy (vibe image-push, HA_DRAIN_WAIT=1): this node is
#    already out of rotation; wait for its in-flight AI runs / tasks, then move
#    its WebSocket clients to the peer, before the recreate.
if [ "${HA_DRAIN_WAIT:-0}" = "1" ]; then
  if ! bash scripts/ha-node-drain.sh app-wait; then
    bash scripts/ha-node-drain.sh app-undrain || true
    echo "Drain did not complete; keeping the running app." >&2
    exit 1
  fi
fi
archive_logs
replacement_receipt="$LOG_ARCHIVE_DIR/.app-replacement"
replaced_container=""
if (umask 077; touch "$replacement_receipt") && { exec 9>>"$replacement_receipt"; } && flock -x 9; then
  replaced_container=$(docker inspect -f '{{.Id}}' "$APP" 2>/dev/null || true)
fi
if { [ "$independent_drain" = 1 ] ||
     { [ "${HA_DRAIN_WAIT:-0}" = 1 ] && [ -n "${HA_ROLLOUT_TOKEN:-}" ] && [ "$recovering_stopped_app" = 0 ]; }; } &&
   ! bash scripts/ha-node-drain.sh require-serving-peer; then
  flock -u 9 2>/dev/null || true
  if [ "$owned_drain" = 1 ]; then
    bash scripts/ha-node-drain.sh edge-off "$HA_NODE" && bash scripts/ha-node-drain.sh app-undrain || true
  fi
  exit 1
fi
if [ -n "${HA_NEW_IMAGE_REF:-}" ]; then
  if [ -n "$previous_image" ] && [ "$previous_image" != "$next_image" ]; then
    docker tag "$previous_image" "${IMAGE_NAME}:${ROLLBACK_TAG}"
  fi
  docker tag "$HA_NEW_IMAGE_REF" "${IMAGE_NAME}:${IMAGE_TAG}"
  log "tagged $HA_NEW_IMAGE_REF as :${IMAGE_TAG}"
fi
log "recreating $APP on ${IMAGE_NAME}:${IMAGE_TAG} (Server 1 covers traffic meanwhile)"
if compose up -d --no-deps --force-recreate app && health_wait &&
   { [ -z "${HA_NEW_IMAGE_REF:-}" ] || bash scripts/ha-node-drain.sh stage-running-assets; }; then
  if [ -n "$replaced_container" ]; then
    replacement=$(docker inspect -f '{{.Id}}' "$APP" 2>/dev/null || true)
    if [ -n "$replacement" ] && [ "$replacement" != "$replaced_container" ]; then
      printf '%s\t%s\n' "$replaced_container" "$replacement" > "$replacement_receipt" || true
    fi
  fi
  log "OK: $APP healthy on $(docker inspect -f '{{.Image}}' "$APP" | cut -c8-19)"
  exit 0
fi

# 5. Roll back (skipped for a pure recreate, e.g. ha-failover switching the
#    app to local backends: the previous image would not fix a config issue).
if [ "${HA_NO_ROLLBACK:-0}" = "1" ] || [ "$recovering_stopped_app" = 1 ]; then
  log "ERROR: $APP unhealthy after recreate; leaving the failed candidate in place"
  compose logs --tail=60 app || true
  exit 1
fi
log "ERROR: new image unhealthy, rolling back to :${ROLLBACK_TAG}"
compose logs --tail=60 app || true
rollback_ref=${previous_image:-${IMAGE_NAME}:${ROLLBACK_TAG}}
if docker image inspect "$rollback_ref" >/dev/null 2>&1; then
  archive_logs
  if [ -n "${HA_ROLLOUT_TOKEN:-}" ] && bash scripts/ha-node-drain.sh local-probe &&
     ! bash scripts/ha-node-drain.sh require-serving-peer; then
    log "ERROR: keeping the ready app running because the peer cannot take traffic"
    exit 1
  fi
  docker tag "$rollback_ref" "${IMAGE_NAME}:${IMAGE_TAG}"
  compose up -d --no-deps --force-recreate app
  if health_wait; then
    log "rolled back, $APP healthy on previous image"
    if [ "$owned_drain" = 1 ]; then
      bash scripts/ha-node-drain.sh edge-off "$HA_NODE"
    fi
  else
    log "ROLLBACK ALSO UNHEALTHY: Server 1 is carrying all traffic"
  fi
fi
exit 1
