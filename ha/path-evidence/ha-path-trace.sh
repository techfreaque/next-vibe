#!/usr/bin/env bash
# ============================================================================
# ha-path-trace: record the inter-site path toward the HA peer while it breaks.
#
# Why (2026-12-09): twice that evening the S1<->S2 path failed in both
# directions on IPv4 and IPv6 (WireGuard runs over IPv6) while both boxes still
# reached the internet. Some S1->S2 connects failed at once (curl exit 7, most
# likely an ICMP unreachable from a router on the way). Nothing recorded which
# hop dropped the traffic. This helper takes one evidence set: mtr (or
# traceroute) toward the peer's public IPv4 on TCP 443, the public IPv6 over
# ICMP, and each WireGuard endpoint on UDP, plus the WG handshake state, the
# local routes and a timed HTTPS connect.
#
# Callers:
#   - ha-failover watch: when the peer becomes unreachable, and once more
#     ~30 s later while it lasts (S2: all paths; S1: S2's role SSH probe).
#   - ha-path-trace-dns.service: follows ha-edge-dns-health and traces when
#     the probe of the peer fails with curl exit 7, or exit 28 before the
#     response started (connect or TLS phase).
#
# Rate limit: at most one set per HA_PATH_TRACE_GAP seconds (default 30) and
# never two at once, so a flapping link cannot pile up probes.
#
# Output: /var/log/ha-path-trace/YYYYMMDD.log (kept HA_PATH_TRACE_KEEP_DAYS,
# default 30) and the journal (journalctl -t ha-path-trace).
#
# Usage (root):
#   ha-path-trace run [--force] <reason...>   one evidence set (foreground)
#   ha-path-trace targets                     print the commands, run nothing
#   ha-path-trace follow-dns                  the follower loop of the service
#
# Peer addresses come from /etc/ha-failover/ha.env: HA_PEER_PUBLIC (IPv4),
# HA_PEER_PUBLIC6 or the bracketed entry of HA_WG_ENDPOINTS (IPv6), and every
# entry of HA_WG_ENDPOINTS (WireGuard endpoints).
# ============================================================================
set -u
CONF="${HA_NODE_ENV:-/etc/ha-failover/ha.env}"
# shellcheck disable=SC1090
[ -f "$CONF" ] && . "$CONF"

NODE="${HA_NODE:?set HA_NODE in $CONF}"
PEER="${HA_PEER:?set HA_PEER in $CONF}"
PEER_PUBLIC="${HA_PEER_PUBLIC:?set HA_PEER_PUBLIC in $CONF}"
DOMAIN="${HA_DOMAIN:-}"
STATE_DIR="${HA_STATE_DIR:-/var/lib/ha-failover}"
LOG_DIR="${HA_PATH_TRACE_DIR:-/var/log/ha-path-trace}"
GAP="${HA_PATH_TRACE_GAP:-30}"
KEEP_DAYS="${HA_PATH_TRACE_KEEP_DAYS:-30}"
FOLLOWUP_AFTER="${HA_PATH_TRACE_FOLLOWUP:-32}"
DNS_CONTAINER="${HA_DNS_HEALTH_CONTAINER:-ha-edge-dns-health}"
TAG="ha-path-trace"

peer_v6() {
  if [ -n "${HA_PEER_PUBLIC6:-}" ]; then echo "$HA_PEER_PUBLIC6"; return; fi
  local e
  for e in ${HA_WG_ENDPOINTS:-}; do
    case "$e" in \[*\]:*) e="${e#\[}"; echo "${e%%\]*}"; return ;; esac
  done
}

# One "<label>|<command>" line per probe. mtr when installed (loss per hop
# over 5 cycles), else single-probe traceroute.
targets() {
  local v6 e host port fam
  v6="$(peer_v6)"
  if command -v mtr >/dev/null 2>&1; then
    echo "tcp443-v4|mtr -4 -n --report --report-wide -c 5 --tcp -P 443 $PEER_PUBLIC"
    [ -n "$v6" ] && echo "icmp-v6|mtr -6 -n --report --report-wide -c 5 $v6"
  else
    echo "tcp443-v4|traceroute -n -T -p 443 -w1 -q1 $PEER_PUBLIC"
    [ -n "$v6" ] && echo "icmp-v6|traceroute -6 -n -I -w1 -q1 $v6"
  fi
  for e in ${HA_WG_ENDPOINTS:-}; do
    port="${e##*:}"; host="${e%:*}"; fam=4
    case "$host" in \[*\]) host="${host#\[}"; host="${host%\]}"; fam=6 ;; esac
    if command -v mtr >/dev/null 2>&1; then
      echo "wg-udp$port-v$fam|mtr -$fam -n --report --report-wide -c 5 --udp -P $port $host"
    else
      echo "wg-udp$port-v$fam|traceroute -$fam -n -U -p $port -w1 -q1 $host"
    fi
  done
}

# Context taken with every set (fast, parallel to the traces).
context() {
  local v6; v6="$(peer_v6)"
  echo "route v4: $(ip -4 route get "$PEER_PUBLIC" 2>&1 | head -1)"
  [ -n "$v6" ] && echo "route v6: $(ip -6 route get "$v6" 2>&1 | head -1)"
  if command -v wg >/dev/null 2>&1; then
    local now hs; now=$(date +%s)
    hs="$(wg show wg0 latest-handshakes 2>/dev/null | awk '{print $2}' | head -1)"
    echo "wg endpoint: $(wg show wg0 endpoints 2>/dev/null | awk '{print $2}' | head -1), handshake $((now - ${hs:-0}))s ago, transfer rx/tx: $(wg show wg0 transfer 2>/dev/null | awk '{print $2"/"$3}' | head -1)"
    echo "wg keepalive (seconds): $(wg show wg0 persistent-keepalive 2>/dev/null | cut -f2)"
  fi
  echo "wg link and queue counters:"
  ip -s link show dev wg0
  tc -s qdisc show dev wg0
  awk '/^Ip:/{print; if (++lines == 2) exit}' /proc/net/snmp
  if [ -r /proc/sys/net/netfilter/nf_conntrack_count ]; then
    echo "conntrack count/max: $(cat /proc/sys/net/netfilter/nf_conntrack_count)/$(cat /proc/sys/net/netfilter/nf_conntrack_max)"
  fi
  if [ -n "${HA_LOCAL_PG:-}" ]; then
    echo "local PostgreSQL checkpoints and restartpoints (WAL positions and distances):"
    docker logs --since 15m --tail 200 "$HA_LOCAL_PG" 2>&1 |
      grep -E '^[0-9-]+ [0-9:.]+ UTC \[[0-9]+\] LOG:  (checkpoint|restartpoint) complete: wrote [0-9]+ buffers'
  fi
  echo "ping v4: $(ping -n -c3 -i0.3 -W1 "$PEER_PUBLIC" 2>&1 | grep -E 'loss|Unreachable|unreachable' | head -2 | tr '\n' ' ')"
  [ -n "$v6" ] && echo "ping v6: $(ping -6 -n -c3 -i0.3 -W1 "$v6" 2>&1 | grep -E 'loss|Unreachable|unreachable' | head -2 | tr '\n' ' ')"
  # Timed HTTPS request to the peer's public IPv4 (curl exit 7 = refused or
  # ICMP unreachable, 28 = timeout). Without HA_DOMAIN only TCP/TLS timing counts.
  local out rc=0 url="https://$PEER_PUBLIC/" opts=(-k)
  [ -n "$DOMAIN" ] && { url="https://$DOMAIN/robots.txt"; opts=(--resolve "$DOMAIN:443:$PEER_PUBLIC"); }
  out="$(curl -s --noproxy '*' -o /dev/null --max-time 4 "${opts[@]}" \
    -w 'http=%{http_code} connect=%{time_connect}s tls=%{time_appconnect}s first_byte=%{time_starttransfer}s' \
    "$url" 2>&1)" || rc=$?
  echo "https v4 $url: curl_exit=$rc $out"
}

emit() { # emit <set id> <text...>: one timestamped line to file + journal
  local line
  line="$(date -u +%FT%TZ) [$TAG $NODE->$PEER $1] ${*:2}"
  printf '%s\n' "$line" >> "$LOG_DIR/$(date -u +%Y%m%d).log"
  logger -t "$TAG" -- "${line#* }" 2>/dev/null || true
}

cmd_run() {
  local force=0
  [ "${1:-}" = "--force" ] && { force=1; shift; }
  local reason="${*:-manual}"
  mkdir -p "$STATE_DIR" "$LOG_DIR"
  exec 8>"$STATE_DIR/path-trace.lock"
  if ! flock -n 8; then
    logger -t "$TAG" -- "skipped (a set is still running): $reason" 2>/dev/null || true
    return 0
  fi
  local now last
  now=$(date +%s)
  last=$(cat "$STATE_DIR/path-trace.last" 2>/dev/null || echo 0)
  if [ "$force" = 0 ] && [ $((now - last)) -lt "$GAP" ]; then
    logger -t "$TAG" -- "skipped (rate limit, last set $((now - last))s ago): $reason" 2>/dev/null || true
    return 0
  fi
  echo "$now" > "$STATE_DIR/path-trace.last"
  find "$LOG_DIR" -maxdepth 1 -name '*.log' -mtime +"$KEEP_DAYS" -delete 2>/dev/null

  local id tmp label cmd i=0
  id="$(date -u +%H%M%S)-$$"
  tmp="$(mktemp -d)"
  emit "$id" "START reason: $reason"
  context > "$tmp/0-context" 2>&1 &
  while IFS='|' read -r label cmd; do
    i=$((i + 1))
    printf '%s\n' "$cmd" > "$tmp/$i-$label.cmd"
    # shellcheck disable=SC2086
    ( s=$(date -u +%T); timeout 60 $cmd > "$tmp/$i-$label" 2>&1; rc=$?
      printf '(started %s, ended %s UTC, exit %s)\n' "$s" "$(date -u +%T)" "$rc" >> "$tmp/$i-$label" ) &
  done < <(targets)
  wait
  local f name
  for f in "$tmp"/*; do
    case "$f" in *.cmd) continue ;; esac
    name="${f##*/}"; name="${name#*-}"
    [ -f "$f.cmd" ] && emit "$id" "$name: \$ $(cat "$f.cmd")"
    while IFS= read -r line; do emit "$id" "$name: $line"; done < "$f"
  done
  emit "$id" "END"
  find "$tmp" -mindepth 1 -delete; rmdir "$tmp"
}

# Follow the edge DNS health daemon. One set when the probe of the peer starts
# failing with a connect-level error, one more after FOLLOWUP_AFTER s if the
# daemon still records a failure, then quiet until the probe passes again.
cmd_follow_dns() {
  local episode=0
  logger -t "$TAG" -- "following $DNS_CONTAINER for connect failures toward $PEER" 2>/dev/null || true
  while :; do
    while IFS= read -r line; do
      case "$line" in
      *"node $PEER probe passing again"*) episode=0 ;;
      *"node $PEER probe failing: "*"curl_exit=7 "* | *"node $PEER probe failing: "*"curl_exit=28 phase=connect"* | *"node $PEER probe failing: "*"curl_exit=28 phase=tls"*)
        [ "$episode" = 1 ] && continue
        episode=1
        ( "$0" run "dns-health: ${line#* ha-dns-health: }" ) &
        (
          sleep "$FOLLOWUP_AFTER"
          why="$(docker exec "$DNS_CONTAINER" cat "/run/ha-dns-health/$PEER.why" 2>/dev/null)"
          case "$why" in *curl_exit=*) "$0" run "dns-health: still failing after ${FOLLOWUP_AFTER}s: $why" ;; esac
        ) &
        ;;
      esac
    done < <(docker logs -f --tail 0 "$DNS_CONTAINER" 2>&1)
    sleep 5
  done
}

case "${1:-}" in
run) shift; cmd_run "$@" ;;
targets) targets | sed 's/^[^|]*|//' ;;
follow-dns) cmd_follow_dns ;;
*) sed -n '2,33p' "$0"; exit 2 ;;
esac
