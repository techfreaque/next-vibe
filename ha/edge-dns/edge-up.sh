#!/bin/bash
set -euo pipefail
# ===========================================================================
# edge-up.sh — stage/start the self-hosted PowerDNS edge on ONE node.
#
# Idempotent + NON-DISRUPTIVE: it only opens :53 on this node's own public +
# WireGuard IP and writes under $EDGE_ZONE_DIR. It touches nothing the app /
# caddy / postgres stack uses. It does NOT make the edge live for the public
# domain — that happens only when the registrar NS delegation is pointed here
# (see README, "Registrar action").
#
# Run ON the node (it reads the node's own role from the arg):
#   ./edge-up.sh s1        # on Server 1  (ns1, public 203.0.113.10)
#   ./edge-up.sh s2        # on Server 2  (ns2, public 198.51.100.20)
#
# Or with --dry-run to just render + validate the zone locally and print what
# it WOULD start.
# ===========================================================================
ROLE="${1:?usage: edge-up.sh <s1|s2> [--dry-run]}"
DRY=0; [ "${2:-}" = "--dry-run" ] && DRY=1

HERE="$(cd "$(dirname "$0")" && pwd)"
zone_dir_override="${EDGE_ZONE_DIR:-}"
. "$HERE/../local-env.sh"
: "${HA_DOMAIN:?set HA_DOMAIN}" "${HA_S1_PUBLIC:?set HA_S1_PUBLIC}" "${HA_S2_PUBLIC:?set HA_S2_PUBLIC}"
export HA_DOMAIN HA_S1_PUBLIC HA_S2_PUBLIC

case "$ROLE" in
  s1) NODE_PUBLIC_IP="$HA_S1_PUBLIC"; NODE_WG_IP="${HA_S1_WG:?set HA_S1_WG}" ;;
  s2) NODE_PUBLIC_IP="$HA_S2_PUBLIC"; NODE_WG_IP="${HA_S2_WG:?set HA_S2_WG}" ;;
  *) echo "role must be s1 or s2" >&2; exit 2 ;;
esac
EDGE_SELF_NODE="$ROLE"
export NODE_PUBLIC_IP NODE_WG_IP EDGE_SELF_NODE
if [ "$DRY" = 1 ]; then
  EDGE_ZONE_DIR="${zone_dir_override:-$(mktemp -d)}"
else
  EDGE_ZONE_DIR="${zone_dir_override:-${EDGE_ZONE_DIR:-/srv/ha-edge/zones}}"
fi
export EDGE_ZONE_DIR
export EDGE_NODES="${EDGE_NODES:-s1=$HA_S1_PUBLIC s2=$HA_S2_PUBLIC}"
if [ "${EDGE_DIRECT_SCOPE:-off}" != off ]; then
  export EDGE_DIRECT_URLS="${EDGE_DIRECT_URLS:-s1=http://${HA_S1_WG:?set HA_S1_WG}:3000 s2=http://${HA_S2_WG:?set HA_S2_WG}:3100}"
fi
records="${EDGE_STATIC_RECORDS_FILE:-$HERE/zone.records.local}"
if [ ! -r "$records" ]; then
  echo "Missing DNS records file: $records" >&2
  exit 2
fi
zone="$EDGE_ZONE_DIR/$HA_DOMAIN.zone"

echo "== edge-up ($ROLE) : public=$NODE_PUBLIC_IP wg=$NODE_WG_IP zonedir=$EDGE_ZONE_DIR dry=$DRY =="

# 1. Render the INITIAL zone with BOTH nodes healthy (the daemon takes over).
# World-readable so the in-container pdns user (setuid=pdns) can read it.
mkdir -p "$EDGE_ZONE_DIR"; chmod 755 "$EDGE_ZONE_DIR"
serial="$(( $(date -u +%s) - 1700000000 ))"   # uint32-safe, monotonic (see daemon note)
ttl="${EDGE_APEX_TTL:-10}"
apex="@\t${ttl}\tIN A\t$HA_S1_PUBLIC\n@\t${ttl}\tIN A\t$HA_S2_PUBLIC\n"
www="www\t${ttl}\tIN A\t$HA_S1_PUBLIC\nwww\t${ttl}\tIN A\t$HA_S2_PUBLIC\n"
template="$(mktemp "$EDGE_ZONE_DIR/.zone-template.XXXXXX")"
initial="$(mktemp "$EDGE_ZONE_DIR/.zone-initial.XXXXXX")"
trap 'unlink "$template" 2>/dev/null || true; unlink "$initial" 2>/dev/null || true' EXIT
python3 "$HERE/../render-config.py" "$HERE/zone.tmpl" > "$template"
cat "$records" >> "$template"
chmod 644 "$template"
mv -f "$template" "$EDGE_ZONE_DIR/zone.tmpl"
named="$(python3 "$HERE/../render-config.py" "$HERE/pdns/named.conf")"
# PowerDNS reads a single-file bind mount. Keep its inode on updates.
printf '%s\n' "$named" > "$EDGE_ZONE_DIR/named.conf"
chmod 644 "$EDGE_ZONE_DIR/named.conf"
# On updates the running health daemon owns the current answer set. Leave
# its existing zone in place so a drained edge never reappears during setup.
if [ "$DRY" = 1 ] || [ ! -s "$zone" ]; then
  sed -e "s/@@SERIAL@@/${serial}/" "$EDGE_ZONE_DIR/zone.tmpl" \
    | awk -v apex="$apex" -v www="$www" '/^;;APEX_A_RECORDS;;$/ { printf apex; next } /^;;WWW_A_RECORDS;;$/ { printf www; next } { print }' \
    > "$initial"
  chmod 644 "$initial"
  mv -f "$initial" "$zone"
  echo "   rendered $zone (serial $serial, apex = both nodes)"
fi

if [ "$DRY" = 1 ]; then
  echo "   DRY-RUN — would run:"
  echo "     docker compose -f $HERE/docker-compose.edge-dns.yml -f $HERE/docker-compose.health.yml up -d"
  echo "   zone preview (apex + NS):"
  grep -E '^(@|ns[12]|\*|www|s2)[[:space:]]' "$zone" | sed 's/^/     /'
  exit 0
fi

# 2. Bring up pdns + the health daemon (compose reads NODE_PUBLIC_IP/NODE_WG_IP
#    and EDGE_ZONE_DIR from the env we exported).
docker compose \
  -f "$HERE/docker-compose.edge-dns.yml" \
  -f "$HERE/docker-compose.health.yml" \
  up -d

echo "   waiting for pdns to answer locally…"
for i in $(seq 1 20); do
  if dig +short +time=2 +tries=1 @"$NODE_PUBLIC_IP" "$HA_DOMAIN" A >/dev/null 2>&1; then
    ans="$(dig +short @"$NODE_PUBLIC_IP" "$HA_DOMAIN" A | sort | tr '\n' ' ')"
    echo "   ✓ pdns answering on $NODE_PUBLIC_IP:53 — apex A = [$ans]"
    echo "   ✓ NS answer: $(dig +short @"$NODE_PUBLIC_IP" "$HA_DOMAIN" NS | tr '\n' ' ')"
    exit 0
  fi
  sleep 1
done
echo "   ✗ pdns did not answer on $NODE_PUBLIC_IP:53 within 20s — check 'docker logs ha-edge-pdns'" >&2
exit 1
