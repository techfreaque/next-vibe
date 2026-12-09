#!/usr/bin/env bash
# ============================================================================
# Install the HA path-evidence tools on S1 or S2 (run as root on the box from
# a checkout or a copy of ha/path-evidence/).
#
# Installs only: /usr/local/sbin/ha-path-trace, /usr/local/sbin/ha-icmp-capture,
# /etc/systemd/system/ha-path-trace-dns.service, ha-icmp-capture.service,
# ha-icmp-prune.{service,timer}, the packages mtr-tiny/traceroute/tcpdump when
# missing, and /var/log/ha-path-trace + /var/log/ha-icmp. Never touches app,
# database, Caddy or DNS containers. ha-failover picks up ha-path-trace by
# itself once the binary exists.
#
# Usage: bash install.sh [--dry-run] [--no-dns-follow]
# Uninstall: systemctl disable --now ha-path-trace-dns ha-icmp-capture ha-icmp-prune.timer
#            and remove the files listed above.
# ============================================================================
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
DRY=0; DNS_FOLLOW=1
for a in "$@"; do
  case "$a" in
  --dry-run) DRY=1 ;;
  --no-dns-follow) DNS_FOLLOW=0 ;;
  *) sed -n '2,16p' "$0"; exit 2 ;;
  esac
done
run() { echo "+ $*"; [ "$DRY" = 1 ] || "$@"; }

[ -f /etc/ha-failover/ha.env ] || { echo "missing /etc/ha-failover/ha.env" >&2; exit 1; }
missing=""
command -v mtr >/dev/null 2>&1 || missing="$missing mtr-tiny"
command -v traceroute >/dev/null 2>&1 || missing="$missing traceroute"
command -v tcpdump >/dev/null 2>&1 || missing="$missing tcpdump"
[ -z "$missing" ] || run env DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends $missing

run install -m 0755 "$SCRIPT_DIR/ha-path-trace.sh" /usr/local/sbin/ha-path-trace
run install -m 0755 "$SCRIPT_DIR/ha-icmp-capture.sh" /usr/local/sbin/ha-icmp-capture
for u in ha-path-trace-dns.service ha-icmp-capture.service ha-icmp-prune.service ha-icmp-prune.timer; do
  run install -m 0644 "$SCRIPT_DIR/$u" "/etc/systemd/system/$u"
done
run install -d -m 0750 /var/log/ha-path-trace
run systemctl daemon-reload
run systemctl enable --now ha-icmp-capture.service ha-icmp-prune.timer
if [ "$DNS_FOLLOW" = 1 ] && docker inspect "${HA_DNS_HEALTH_CONTAINER:-ha-edge-dns-health}" >/dev/null 2>&1; then
  run systemctl enable --now ha-path-trace-dns.service
else
  echo "edge DNS health container not found or --no-dns-follow: ha-path-trace-dns not enabled"
fi
[ "$DRY" = 1 ] || systemctl --no-pager --lines=0 status ha-icmp-capture ha-path-trace-dns 2>/dev/null | grep -E '●|Active:' || true
