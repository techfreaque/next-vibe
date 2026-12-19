#!/usr/bin/env bash
# Install edge routing snippets on this node as one step.
#
#   install-routing.sh <s1|s2> <file.caddy>...
#
# Writes each snippet into the edge container's /data/ha-routing (through the
# bind mount, same inode), validates the complete Caddyfile, reloads and ends
# with `host-evidence.py --check-drift`. A failed validation or reload puts
# the previous files back. The whole install runs under an exclusive lock;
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
trap 'find "$prev" -delete' EXIT

restore() {
  for f in "$@"; do
    n="$(basename "$f")"
    if [ -f "$prev/$n.absent" ]; then
      "$docker" exec "$caddy" rm -f "$routing/$n"
    else
      "$docker" exec -i "$caddy" sh -c "cat > '$routing/$n'" < "$prev/$n"
    fi
  done
}

for f in "$@"; do
  n="$(basename "$f")"
  if "$docker" exec "$caddy" test -f "$routing/$n"; then
    "$docker" exec "$caddy" cat "$routing/$n" > "$prev/$n"
  else
    : > "$prev/$n.absent"
  fi
done

for f in "$@"; do
  n="$(basename "$f")"
  "$docker" exec -i "$caddy" sh -c "cat > '$routing/$n'" < "$f"
  echo "install-routing: wrote $n $(sha256sum < "$f" | cut -c1-12)"
done

if ! "$docker" exec "$caddy" caddy validate "${config[@]}"; then
  restore "$@"
  die "validation failed; previous files restored, running edge unchanged"
fi
if ! "$docker" exec "$caddy" caddy reload "${config[@]}"; then
  restore "$@"
  "$docker" exec "$caddy" caddy reload "${config[@]}" || true
  die "reload failed; previous files restored and reloaded"
fi

# Same environment as the timer (S2's unit sets HA_EDGE_LABEL_CONTAINER).
unit_env="$(systemctl show -p Environment --value ha-host-evidence.service 2> /dev/null || true)"
# shellcheck disable=SC2086 # unit Environment= is a space-separated list
env $unit_env python3 -I "$lib/host-evidence.py" --check-drift
