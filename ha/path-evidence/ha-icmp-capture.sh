#!/usr/bin/env bash
# ============================================================================
# ha-icmp-capture: keep the last 48 h of ICMP errors seen on the public
# interface, so a path failure between the HA boxes leaves router evidence
# (which hop answered "unreachable" or "time exceeded", for which packet).
#
# Captures only inbound ICMPv4 type 3 (destination unreachable) and 11 (time
# exceeded) and ICMPv6 type 1 (destination unreachable) and 3 (time
# exceeded), 256 bytes per packet: the router address, the code and the
# quoted header of our original packet. Hourly files:
#   /var/log/ha-icmp/YYYYMMDD-HHMMSS.pcap (start of each hour of capture;
#   a restart opens a new file instead of truncating the current one)
#
# Usage (root, normally via systemd):
#   ha-icmp-capture run      exec tcpdump (ha-icmp-capture.service)
#   ha-icmp-capture prune    drop files older than HA_ICMP_KEEP_HOURS (48),
#                            keep the total under HA_ICMP_MAX_MB (200) and
#                            stop keeping history when the filesystem has
#                            less than HA_ICMP_MIN_FREE_MB (2048) free
#   ha-icmp-capture status   iface, files, total size
#
# Read: tcpdump -nr /var/log/ha-icmp/20261209-183000.pcap
#       tcpdump -nr <file> -v 'host 203.0.113.10'   (quoted original packet)
# ============================================================================
set -u
DIR="${HA_ICMP_DIR:-/var/log/ha-icmp}"
KEEP_HOURS="${HA_ICMP_KEEP_HOURS:-48}"
MAX_MB="${HA_ICMP_MAX_MB:-200}"
MIN_FREE_MB="${HA_ICMP_MIN_FREE_MB:-2048}"
FILTER='icmp[0]=3 or icmp[0]=11 or icmp6[0]=1 or icmp6[0]=3'

iface() {
  if [ -n "${HA_ICMP_IFACE:-}" ]; then echo "$HA_ICMP_IFACE"; return; fi
  ip -4 route get 1.1.1.1 2>/dev/null | awk '{for (i = 1; i < NF; i++) if ($i == "dev") { print $(i + 1); exit }}'
}

prune() {
  [ -d "$DIR" ] || return 0
  find "$DIR" -maxdepth 1 -name '*.pcap' -mmin +$((KEEP_HOURS * 60)) -delete
  local total free f
  # Oldest first; the newest file is the one tcpdump is writing.
  while :; do
    total=$(du -sm "$DIR" | awk '{print $1}')
    free=$(df -Pm "$DIR" | awk 'NR == 2 {print $4}')
    [ "$total" -le "$MAX_MB" ] && [ "$free" -ge "$MIN_FREE_MB" ] && break
    f="$(ls -1tr "$DIR"/*.pcap 2>/dev/null | head -1)"
    [ -n "$f" ] && [ "$(ls -1 "$DIR"/*.pcap | wc -l)" -gt 1 ] || break
    echo "ha-icmp-capture: removing $f (total ${total} MB, free ${free} MB)"
    rm -f -- "$f"
  done
}

case "${1:-}" in
run)
  dev="$(iface)"
  [ -n "$dev" ] || { echo "ha-icmp-capture: no public interface found (set HA_ICMP_IFACE)" >&2; exit 1; }
  install -d -m 0750 -o tcpdump -g tcpdump "$DIR" 2>/dev/null || install -d -m 0750 "$DIR"
  prune
  user=root; id tcpdump >/dev/null 2>&1 && user=tcpdump
  echo "ha-icmp-capture: capturing ICMP errors on $dev into $DIR (as $user)"
  exec tcpdump -n -U -Q in -s 256 -i "$dev" -Z "$user" -G 3600 -w "$DIR/%Y%m%d-%H%M%S.pcap" "$FILTER"
  ;;
prune) prune ;;
status)
  echo "iface: $(iface)"
  ls -l "$DIR" 2>/dev/null
  du -sh "$DIR" 2>/dev/null
  ;;
*) sed -n '2,26p' "$0"; exit 2 ;;
esac
