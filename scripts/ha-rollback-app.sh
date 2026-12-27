#!/bin/bash
# Restore only this node's Compose app. With arguments, the caller supplies
# the candidate revision, running candidate ID and exact pre-roll image ID.
# `--inspect` prints this node's running and recorded rollback image for
# `vibe ops-deploy --mode=rollback` and changes nothing.
set -euo pipefail

node_env="${HA_NODE_ENV:-/etc/ha-failover/ha.env}"
set -a
. "$node_env"
set +a
cd "${HA_APP_DIR:?HA_APP_DIR must point to the application checkout}"

case "${HA_NODE:?}" in
  s1) project=(); default_files='-f docker-compose.prod.yml' ;;
  s2)
    project=(-p "${HA_COMPOSE_PROJECT:?HA_COMPOSE_PROJECT must select the S2 app}")
    default_files='-f docker-compose.prod.yml -f docker-compose.standalone.yml -f docker-compose.s2-ha.yml'
    ;;
  *) echo "Unknown HA node: $HA_NODE" >&2; exit 1 ;;
esac
read -r -a files <<< "${HA_COMPOSE_FILES:-$default_files}"
compose() { docker compose "${project[@]}" --env-file .env "${files[@]}" "$@"; }
drain() { bash scripts/ha-node-drain.sh "$@"; }

active=$(compose config --format json | python3 -c 'import json,sys; print(json.load(sys.stdin)["services"]["app"]["image"])')
running=$(docker inspect -f '{{.Image}}' "${HA_APP_CONTAINER:?}")
old_container=$(docker inspect -f '{{.Id}}' "$HA_APP_CONTAINER")
state=$(docker inspect -f '{{.State.Status}}' "$HA_APP_CONTAINER")
case "$HA_NODE:$active" in
  s1:*:latest) fallback="${active%:*}:rollback" ;;
  s2:*:latest|s1:*) echo "Unexpected app image for $HA_NODE: $active" >&2; exit 1 ;;
  s2:*:*) fallback="$active-rollback" ;;
  *) echo "Missing app image tag" >&2; exit 1 ;;
esac
if [ "${1:-}" = --inspect ]; then
  revision_label='{{index .Config.Labels "org.opencontainers.image.revision"}}'
  printf 'running\t%s\t%s\t%s\n' "$running" "$(docker inspect -f "$revision_label" "$HA_APP_CONTAINER")" "$state"
  if recorded=$(docker image inspect -f "{{.Id}} $revision_label" "$fallback" 2>/dev/null); then
    printf 'rollback\t%s\t%s\n' "${recorded%% *}" "${recorded#* }"
  else
    printf 'rollback\t-\t-\n'
  fi
  if [ -f "${HA_CADDY_DRAIN_DIR:?}/$HA_NODE" ]; then echo $'drained\tyes'; else echo $'drained\tno'; fi
  # Nodes this box keeps out of its DNS zone: a stopped rollout can leave the
  # two boxes with different ones.
  zone_drains=()
  for node in s1 s2; do
    if [ -f "${HA_ZONE_DIR:-/srv/ha-edge/zones}/drain.$node" ]; then zone_drains+=("$node"); fi
  done
  printf 'zoneDrains\t%s\n' "${zone_drains[*]:-}"
  # Applied migrations as one JSON line, from this node's PostgreSQL (writer or standby).
  applied=$(docker exec "${HA_LOCAL_PG:?}" psql -U postgres -d "${HA_DRAIN_PG_DB:-postgres}" -Atc \
    "select coalesce(jsonb_agg(jsonb_build_object('hash', hash, 'createdAt', coalesce(created_at, 0)) order by id), '[]') from public.__drizzle_migrations__" 2>/dev/null) || applied=-
  printf 'applied\t%s\n' "$applied"
  exit 0
fi
if [ "$#" -ne 0 ]; then
  [ "$#" -eq 3 ] || exit 2
  revision=$(docker inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$HA_APP_CONTAINER")
  [ "$revision" = "$1" ] && [ "$running" = "$2" ] ||
    { echo "App changed since smoke started; rollback refused" >&2; exit 1; }
  [[ $3 =~ ^sha256:[a-f0-9]{64}$ ]] || { echo "No previous running app image available" >&2; exit 1; }
  fallback="$3"
fi
previous=$(docker image inspect -f '{{.Id}}' "$fallback")
if [ "$running" = "$previous" ] && [ "$state" = running ]; then
  echo "$HA_NODE already runs $previous"
else
  for image in "$active" "$previous"; do
    image_env=$(docker image inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$image")
    if grep -q '^PGDATA=' <<< "$image_env"; then
      echo "Refusing to retag a PostgreSQL image" >&2
      exit 1
    fi
  done

  # A live app needs the same handoff as a forward roll. In particular, a
  # browser failure on the sole origin is no reason to sever all its streams.
  owned_drain=0
  if [ "$state" != exited ] && [ "$state" != dead ]; then
    drain require-serving-peer
    drain stage-assets "$previous"
    if ! drain edge-drained; then
      owned_drain=1
    fi
    drain replacement-drain
  fi

  drain archive-app || echo "WARN: could not archive outgoing app logs" >&2
  receipt="${LOG_ARCHIVE_DIR:-$PWD/logs}/.app-replacement"
  mkdir -p "$(dirname "$receipt")"
  (umask 077; touch "$receipt")
  exec 9>>"$receipt"
  flock -x 9
  if [ "$(docker inspect -f '{{.Id}}' "$HA_APP_CONTAINER")" != "$old_container" ]; then
    echo "App changed while preparing rollback; rollback refused" >&2
    exit 1
  fi
  if [ "$state" != exited ] && [ "$state" != dead ] && ! drain require-serving-peer; then
    flock -u 9
    if [ "$owned_drain" = 1 ]; then
      drain edge-off "$HA_NODE" && drain app-undrain || true
    fi
    exit 1
  fi
  docker tag "$previous" "$active"
  compose up -d --no-deps --force-recreate --pull never --no-build app
fi
bash scripts/ha-edge-canary.sh --wait
drain stage-running-assets
if [ "${owned_drain:-0}" = 1 ]; then
  drain edge-off "$HA_NODE"
fi
if [ -n "${receipt:-}" ]; then
  new_container=$(docker inspect -f '{{.Id}}' "$HA_APP_CONTAINER")
  if [ "$new_container" != "$old_container" ]; then
    printf '%s\t%s\n' "$old_container" "$new_container" > "$receipt"
  fi
fi
echo "$HA_NODE rollback verified on $previous"
