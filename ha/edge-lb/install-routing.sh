#!/usr/bin/env bash
# Install edge routing snippets on this node as one step.
#
#   install-routing.sh <s1|s2> <file.caddy>...
#
# Writes each snippet into the edge container's /data/ha-routing (through the
# bind mount, same inode), validates the complete Caddyfile, reloads and ends
# with `host-evidence.py --check-drift`. A failure after a write puts the
# previous files back. The whole install runs under an exclusive lock;
# host-evidence.py defers its drift check while the lock is held, because
# between the write and the reload the disk config really differs from the
# running edge (prod 2026-12-19 11:39 S1, a hand-run install reported as
# drift). Drain the node first (ha-node-drain.sh edge-on) for traffic-path
# files; this tool does not drain.
set -euo pipefail

die() {
  echo "install-routing: $*" >&2
  exit 1
}

node="${1:-}"
[ $# -ge 2 ] || die "usage: install-routing.sh <s1|s2> <file.caddy>..."
shift
case "$node" in
  s1)
    caddy="${HA_CADDY_CONTAINER:-caddy-caddy-1}"
    config=(--config /etc/caddy/Caddyfile)
    ;;
  s2)
    caddy="${HA_CADDY_CONTAINER:-caddy}"
    config=(--config /config/caddy/Caddyfile.autosave --adapter caddyfile)
    ;;
  *) die "node must be s1 or s2" ;;
esac
docker="${HA_DOCKER_BIN:-docker}"
lib="${HA_LIB_DIR:-$(dirname "$(readlink -f "$0")")}"
lock="${HA_ROUTING_INSTALL_LOCK:-/run/unbottled-ha-routing.lock}"
routing=/data/ha-routing

for f in "$@"; do
  [ -f "$f" ] || die "missing file: $f"
  case "$(basename "$f")" in
    *.caddy) ;;
    *) die "not a routing snippet: $f" ;;
  esac
done

exec 9>"$lock"
flock -w 120 9 || die "another routing install holds $lock"

prev="$(mktemp -d "${TMPDIR:-/run}/ha-routing-prev.XXXXXX")"
retain_previous=0
trap 'if [ "$retain_previous" = 0 ]; then find "$prev" -delete; fi' EXIT

restore() {
  local n failed=0
  for n in "${written[@]}"; do
    if [ -f "$prev/$n.absent" ]; then
      "$docker" exec "$caddy" rm -f "$routing/$n" || failed=1
    else
      "$docker" exec -i "$caddy" sh -c 'cat > "$1"' sh "$routing/$n" < "$prev/$n" || failed=1
    fi
  done
  return "$failed"
}

rollback() {
  local problem="$1" reload="$2"
  if ! restore; then
    retain_previous=1
    die "$problem; file rollback failed, originals at $prev"
  fi
  if [ "$reload" = yes ] && ! "$docker" exec "$caddy" caddy reload "${config[@]}"; then
    retain_previous=1
    die "$problem; previous files restored, previous config reload failed, originals at $prev"
  fi
  die "$problem; previous files restored"
}

for f in "$@"; do
  n="$(basename "$f")"
  status=0
  "$docker" exec "$caddy" sh -c 'if [ -f "$1" ]; then cat "$1"; else exit 42; fi' \
    sh "$routing/$n" > "$prev/$n" || status=$?
  case "$status" in
    0) ;;
    42) : > "$prev/$n.absent" ;;
    *) die "cannot snapshot $n (docker exit $status)" ;;
  esac
done

written=()
for f in "$@"; do
  n="$(basename "$f")"
  # A failed transfer can already have truncated the destination.
  written+=("$n")
  "$docker" exec -i "$caddy" sh -c 'cat > "$1"' sh "$routing/$n" < "$f" ||
    rollback "could not write $n" no
  echo "install-routing: wrote $n $(sha256sum < "$f" | cut -c1-12)"
done

if ! "$docker" exec "$caddy" caddy validate "${config[@]}"; then
  rollback "validation failed, running edge unchanged" no
fi
if ! "$docker" exec "$caddy" caddy reload "${config[@]}"; then
  rollback "reload failed" yes
fi

# Same environment as the timer (S2's unit sets HA_EDGE_LABEL_CONTAINER).
unit_env="$(systemctl show -p Environment --value ha-host-evidence.service 2> /dev/null || true)"
# shellcheck disable=SC2086 # unit Environment= is a space-separated list
env $unit_env python3 -I "$lib/host-evidence.py" --check-drift ||
  rollback "configuration readback failed" yes
