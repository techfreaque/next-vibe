#!/bin/bash
# ============================================================================
# ha-node-drain.sh: take ONE unbottled HA node out of rotation, let its
# in-flight work finish, and put it back. Runs ON a box (root), acts on that
# box only; `vibe image-push` calls it on both boxes in the right order:
#
#   both boxes:  preflight <node>     refuse if the other node is drained or
#                                     unhealthy (never drain both at once)
#   node's box:  soft-drain           (before edge-on, when the edge has the
#                                     ai-drain route) the node stays in DNS and
#                                     keeps serving every request except NEW AI
#                                     runs, which its Caddy sends to the peer
#                                     (ai-drain.<node> marker, peer-first with
#                                     local fallback). Waits, progress-based like
#                                     app-wait, until the AI work that predates
#                                     it is gone, so a long agent run never
#                                     leaves the peer serving alone for an open
#                                     ended time. Then edge-on + app-wait only
#                                     wait for short requests.
#   both boxes:  edge-on <node>       DNS drops <node> (drain file read by this
#                                     box's ha-dns-health); on <node>'s own box
#                                     Caddy also sends every NEW request and
#                                     WebSocket upgrade to the peer (file
#                                     matcher, no reload). Open connections
#                                     (AI streams over WS, in-flight requests)
#                                     stay where they are.
#   node's box:  app-wait             ask the app to report its in-flight work
#                                     (AI runs/loops, async tool tasks, cron
#                                     attempts; cron stops claiming), wait for
#                                     0 (stable for HA_DRAIN_STABLE s) as long
#                                     as the work makes progress; fail fast on
#                                     work without progress for HA_DRAIN_STALL
#                                     s (a leak: ids in the error), fail at the
#                                     HA_DRAIN_MAX_WAIT ceiling. Then close
#                                     every client WebSocket with 1012 so
#                                     browsers reconnect to the peer.
#                (deploy script recreates the app + health-checks it)
#   both boxes:  swap <node> <peer>   between the two node rolls: <node> (new
#                                     build) takes the traffic back and <peer>
#                                     (old build) is drained in the same step,
#                                     so the boxes never serve mixed builds
#                                     side by side (chunk 404s)
#   both boxes:  soft-swap <node> <peer>
#                                     like swap, but <peer> stays in DNS and
#                                     only hands its NEW AI runs to <node>;
#                                     soft-drain then waits on <peer>'s box,
#                                     edge-on <peer> follows. Both builds serve
#                                     side by side while <peer>'s older AI runs
#                                     finish (asset union + build-id reload
#                                     cover the skew; see ha/README.md).
#   both boxes:  edge-off <node> [--wait]
#                                     undrain; --wait blocks until this box's
#                                     zone publishes <node> again
#
#   node's box:  caddy-replace        the only way to recreate this box's Caddy:
#                                     soft/full drain, WebSocket clients moved,
#                                     waits until no client connection is left
#                                     (stall rule, no extra deadline), collects
#                                     the log that goes with it, graceful
#                                     stop, compose recreate from the container's
#                                     own labels, canary, edge-off. caddy-recreate
#                                     alone refuses while the node takes traffic.
#
# Other verbs: status, app-undrain (abort without recreate), soft-undrain
# (drop the ai-drain marker and the app drain request), ai-drain-supported
# (exit 0 when this edge's active config has the ai-drain route), probe <node>
# (public IP, through Caddy), local-probe (this box's app, bypassing Caddy),
# revision (the commit the running app image was built from, read-only).
#
# App contract (src/vibe/platforms/web/drain.ts): files in /app/.tmp/drain of
# the app container: `request`, `ws-close`, `status-next.json`,
# `status-server.json`. scripts/ha-drain-policy.py turns the two status files
# into a verdict (idle / wait / stalled / ceiling, see its header). An image
# without that code never writes status: then the wait falls back to the DB
# (threads streaming at drain start must stop streaming) with a minimum wait
# of HA_DRAIN_FALLBACK_MIN seconds and HA_DRAIN_STALL as a fixed timeout.
#
# Config: /etc/ha-failover/ha.env (HA_NODE, HA_PEER, HA_SELF_PUBLIC,
# HA_PEER_PUBLIC, HA_LOCAL_PG), overridable via env. Never touches the
# co-hosted site containers on Server 2.
# ============================================================================
set -uo pipefail

if [ "${1:-}" = rollback ]; then
  shift
  exec bash "$(dirname "${BASH_SOURCE[0]}")/ha-rollback-app.sh" "$@"
fi

node_env="${HA_NODE_ENV:-/etc/ha-failover/ha.env}"
[ -f "$node_env" ] && . "$node_env"

NODE="${HA_NODE:?HA_NODE unset (no /etc/ha-failover/ha.env?)}"
PEER="${HA_PEER:?HA_PEER unset}"
SELF_IP="${HA_SELF_PUBLIC:?HA_SELF_PUBLIC unset}"
PEER_IP="${HA_PEER_PUBLIC:?HA_PEER_PUBLIC unset}"
case "$NODE" in
s1)
  DEF_APP=next-vibe-app
  DEF_CADDY_DIR=/srv/caddy-primary/ha-drain
  DEF_APP_URL=http://127.0.0.1:3000
  ;;
*)
  DEF_APP=next-vibe-app-ha
  DEF_CADDY_DIR=/srv/caddy-secondary/ha-drain
  DEF_APP_URL="http://${HA_SELF_WG:-127.0.0.1}:3100"
  ;;
esac
APP="${HA_APP_CONTAINER:-$DEF_APP}"
APP_URL="${HA_APP_LOCAL_URL:-$DEF_APP_URL}"
CADDY_DRAIN_DIR="${HA_CADDY_DRAIN_DIR:-$DEF_CADDY_DIR}"
ZONE_DIR="${HA_ZONE_DIR:-/srv/ha-edge/zones}"
PROBE_HOST="${HA_PROBE_HOST:-${HA_DOMAIN:-example.com}}"
ZONE_FILE="${HA_ZONE_FILE:-$ZONE_DIR/$PROBE_HOST.zone}"
WARM_COOKIE_FILE="${HA_PROBE_COOKIE_FILE:-/etc/ha-failover/probe-cookie}"
PG_CONTAINER="${HA_LOCAL_PG:-}"
PG_DB="${HA_DRAIN_PG_DB:-postgres}"
# Progress-based drain policy: work that keeps progressing (AI stream parts,
# phase changes, streamed HTTP chunks) is waited for up to DRAIN_MAX_WAIT (the
# safety net, logged loudly); any item silent for DRAIN_STALL seconds is a
# leak and fails the drain at once. HA_DRAIN_TIMEOUT is the old name of the
# stall limit.
DRAIN_STALL="${HA_DRAIN_STALL:-${HA_DRAIN_TIMEOUT:-900}}"
DRAIN_MAX_WAIT="${HA_DRAIN_MAX_WAIT:-7200}"
DRAIN_POLL="${HA_DRAIN_POLL:-2}"
DRAIN_POLICY="$(dirname "${BASH_SOURCE[0]}")/ha-drain-policy.py"
DRAIN_STABLE="${HA_DRAIN_STABLE:-10}"
FALLBACK_MIN="${HA_DRAIN_FALLBACK_MIN:-60}"
WS_GRACE="${HA_DRAIN_WS_GRACE:-15}"
APP_DRAIN_DIR=/app/.tmp/drain
AI_DRAIN_MARKER="$CADDY_DRAIN_DIR/ai-drain.$NODE"
APP_DRAIN_RECEIPT="$CADDY_DRAIN_DIR/rollout-app.$NODE"
STEAL_SHED_MARKER="$CADDY_DRAIN_DIR/shed.$NODE"
SHED_POLL="${HA_SHED_SAMPLE_S:-5}"
SOFT_PEER_CHECK_EVERY="${HA_SOFT_PEER_CHECK_EVERY:-30}"

log() { printf '%s [ha-drain %s] %s\n' "$(date -u +%H:%M:%S)" "$NODE" "$*"; }
die() { log "ERROR: $*"; exit 1; }

node_ip() { [ "$1" = "$NODE" ] && echo "$SELF_IP" || echo "$PEER_IP"; }
check_node() { [ "$1" = "$NODE" ] || [ "$1" = "$PEER" ] || die "unknown node '$1' (this box: $NODE, peer: $PEER)"; }

rollout_owned() { [ -f "$1" ] && grep -qE '^rollout [[:alnum:]-]+$' "$1"; }

# A cut between opening and writing a marker must never leave a manual drain.
write_rollout_marker() {
  local marker="$1" file="$1.rollout-pending" status=0
  shift
  printf '%s\n' "rollout $HA_ROLLOUT_TOKEN" "$@" > "$file" &&
    mv -n "$file" "$marker" || status=$?
  rm -f "$file" || return 1
  return "$status"
}

# Existing markers may belong to a manual maintenance operation.
mark_drain() {
  local marker="$1" fallback="${2:-}"
  [ ! -e "$marker" ] || return 0
  if [ -n "${HA_ROLLOUT_TOKEN:-}" ]; then
    write_rollout_marker "$marker"
  elif [ -n "$fallback" ]; then
    printf '%s\n' "$fallback" > "$marker"
  else
    : > "$marker"
  fi
}

# The DNS readiness route checks the addressed origin's renderer and DB.
# Require the exact status and body so a redirect or HTML cannot pass.
readiness_probe() {
  local response
  response="$(curl -fs --max-time 6 --noproxy '*' -A unbottled-ha-probe/1 \
    -w '%{http_code}' "$@")" || return 1
  [[ "$response" == $'ready\n200' ]]
}

probe() {
  local ip
  check_node "$1"
  ip="$(node_ip "$1")"
  readiness_probe --resolve "${PROBE_HOST}:443:${ip}" "https://${PROBE_HOST}/_ha/ready"
}

# The same DB-backed probe against THIS box's app directly (bypassing Caddy,
# which forwards a drained node's requests to the peer).
local_probe() {
  readiness_probe "${APP_URL}/_ha/ready"
}

# One gate can span a transient failure without changing any drain markers.
retry_probe() {
  local attempt
  for attempt in 1 2 3; do
    "$@" && return 0
    [ "$attempt" = 3 ] || sleep 2 || return 1
  done
  return 1
}

# Report shed from a complete readiness response even when readiness itself
# fails. Only HTTP 200 without the marker can establish that the hold is clear.
peer_shed_sample() {
  local headers status shed
  headers="$(curl -sS --max-time 6 --noproxy '*' -A unbottled-ha-probe/1 \
    -D - -o /dev/null --resolve "${PROBE_HOST}:443:$(node_ip "$1")" \
    "https://${PROBE_HOST}/_ha/ready")" || return 1
  read -r status shed <<< "$(awk '
    /^HTTP\// { sub(/\r$/, ""); status = $2; shed = 0 }
    tolower($0) ~ /^x-ha-shed:[[:space:]]*host-cpu-steal[[:space:]]*$/ { shed = 1 }
    END { print (status ? status : "unknown"), shed + 0 }
  ' <<< "$headers")"
  case "$status:$shed" in
    200:1) echo ready-shed ;;
    503:1) echo shed ;;
    200:0) echo clear ;;
    *) log "peer check: $1 shed probe returned HTTP $status" >&2; return 1 ;;
  esac
}

# The shed controller owns its marker. On the other box, use the same
# readiness header as DNS health, including when a deploy drain returns 503.
# An unreachable peer cannot vouch for removing its DNS drain.
# Status: 0 shed, 1 clear, 2 unavailable.
steal_shed_state() {
  local target="$1" sample
  if [ "$target" = "$NODE" ]; then
    [ -f "$STEAL_SHED_MARKER" ]
    return
  fi
  sample="$(retry_probe peer_shed_sample "$target")" || return 2
  [ "$sample" != clear ]
}

require_unshed() {
  local state=0
  steal_shed_state "$@" || state=$?
  case "$state" in
    0) die "$1 is held by CPU steal shedding; keeping the drain" ;;
    1) return 0 ;;
    *) die "$1 shed state unavailable; keeping the DNS drain" ;;
  esac
}

# On edge-off, only a healthy shed peer can short-circuit the DNS wait.
target_is_steal_shed() {
  if [ "$1" = "$NODE" ]; then
    [ -f "$STEAL_SHED_MARKER" ]
  else
    [ "$(peer_shed_sample "$1" 2>/dev/null)" = ready-shed ]
  fi
}

# This step was told to stop waiting (scripts/ha-rollout-lock.sh stop).
rollout_stopped() { [ -n "${HA_ROLLOUT_STEP:-}" ] && [ ! -e "$HA_ROLLOUT_STEP" ]; }

# Keep the current traffic arrangement while the controller owns the hold.
# A failed observation is a handoff error. Only a confirmed shed waits.
wait_for_shed_release() {
  local target="$1" state start=$SECONDS waiting=0
  while :; do
    ! rollout_stopped || die "the rollout was stopped; keeping current traffic"
    state=0
    steal_shed_state "$target" || state=$?
    case "$state" in
      0)
        if [ "$waiting" = 0 ]; then
          log "handoff: waiting for $target's CPU steal shed to clear; keeping current traffic"
          logger -t ha-rollout -p daemon.info -- "handoff waiting: target=$target reason=cpu-steal-shed" ||
            log "WARN: could not record the handoff wait in journald"
          waiting=1
        fi
        sleep "$SHED_POLL" || die "CPU steal shed wait interrupted"
        ;;
      1)
        [ "$waiting" = 0 ] || log "handoff: $target's CPU steal shed cleared after $((SECONDS - start))s"
        return 0
        ;;
      *) die "$target shed state unavailable; keeping current traffic" ;;
    esac
  done
}

warm_page_ok() {
  local status
  status="$(curl -s -o /dev/null -w '%{http_code}' --max-time 60 -A unbottled-ha-warmup/1 \
    -H "Cookie: $1" "${APP_URL}$2")" && [ "$status" = 200 ]
}

# Warm a freshly started app before it takes traffic again: the first render
# of a route after a start can take seconds (seen: 15 s for /en-US on a new
# container). Help and incognito chat must answer before the handoff: these
# cold documents returned 503 while the new node was serving alone.
# The AI stream route is warmed with a GET (answered 405, no side effects):
# Next loads its module graph to dispatch it. 2026-12-11 the first chat
# message after a deploy froze the renderer for 14 s on S1 (uptime 238 s) and
# 7.7 s on S2 (uptime 34 s) while each was taking user traffic.
warm_up() {
  local p cookie
  cookie="$(head -1 "$WARM_COOKIE_FILE" 2>/dev/null || true)"
  if [ -z "$cookie" ]; then
    log "warm-up skipped (no probe cookie)"
    return 0
  fi
  for p in ${HA_WARM_PATHS:-/robots.txt /en-US /en-US/threads/private/new /en-US/story /en-GLOBAL/threads/incognito/new /en-GLOBAL/help /api/en-US/vibe/agent/models/uncensored-consent /api/en-US/vibe/agent/skills/favorites /api/en-US/leads/tracking /api/en-US/vibe/agent/ai-stream/stream}; do
    case "$p" in
      /en-GLOBAL/threads/incognito/new|/en-GLOBAL/help)
        if ! retry_probe warm_page_ok "$cookie" "$p"; then
          log "warm-up failed at $p"
          return 1
        fi
        ;;
      *) warm_page_ok "$cookie" "$p" || true ;;
    esac
  done
  # Other locales load their own translation modules on first render. Without
  # this, the first visitor per locale after a swap blocked the renderer for
  # ~0.9 s (2026-12-14 19:17 UTC: readiness /robots.txt probe hit its 850 ms
  # deadline twice 25 s after the handoff and the edge reported 503s).
  # Best effort: a failure here never blocks the handoff.
  local loc
  for loc in ${HA_WARM_LOCALES:-de-DE pl-PL es-ES fr-FR it-IT sk-SK hi-IN id-ID pt-BR en-IN}; do
    for p in "/$loc/threads/incognito/new" "/$loc/story"; do
      curl -s -o /dev/null --max-time 60 -A unbottled-ha-warmup/1 \
        -H "Cookie: $cookie" "${APP_URL}${p}" || true
    done
  done
  log "warm-up done ($APP_URL)"
}

# Before this box leaves rotation the peer's edge must serve user traffic from
# the peer's OWN app: its readiness passes and a canary path through its public
# edge is not relayed back to this box. A peer still drained (Caddy flag) sends
# that canary here, which this check refuses, so both edges can never point at
# each other. HA_DRAIN_SKIP_PEER_CHECK=1 overrides it for a dead peer only.
peer_edge_serves_own() {
  local headers upstream
  if [ "${1:-}" != --required ] && [ "${HA_DRAIN_SKIP_PEER_CHECK:-0}" = "1" ]; then
    log "WARN: peer check skipped (HA_DRAIN_SKIP_PEER_CHECK=1)"
    return 0
  fi
  probe "$PEER" || { log "peer check: $PEER readiness through its edge failed"; return 1; }
  # /robots.txt keeps local-first selection even with a peer preference.
  headers="$(curl -fsS --noproxy '*' --max-time 6 -A unbottled-ha-probe/1 -o /dev/null -D - \
    --resolve "${PROBE_HOST}:443:${PEER_IP}" "https://${PROBE_HOST}/robots.txt")" || {
    log "peer check: $PEER edge did not answer /robots.txt"
    return 1
  }
  upstream="$(tr -d '\r' <<< "$headers" | awk -F': ' 'tolower($1) == "x-ha-upstream" { v = $2 } END { print v }')"
  if [ -z "$upstream" ] || [ "$upstream" = "${APP}:3000" ]; then
    log "peer check: $PEER edge answered from '${upstream:-unknown}', not from its own app (still drained?)"
    return 1
  fi
  log "peer check: $PEER edge serves its own app ($upstream)"
}

# A single CPU-steal sample must not abort a deploy: three tries, 2 s apart.
peer_edge_serves_own_retry() {
  retry_probe peer_edge_serves_own "$@"
}

# Recheck shed after the canary, even if a probe missed while the hold began.
wait_for_serving_peer() {
  local peer_ready state
  while :; do
    wait_for_shed_release "$PEER"
    peer_ready=0 state=0
    peer_edge_serves_own_retry --required && peer_ready=1
    steal_shed_state "$PEER" || state=$?
    case "$state" in
      0) continue ;;
      1) [ "$peer_ready" = 1 ] && return 0 ;;
      *) die "$PEER shed state unavailable; $NODE keeps serving" ;;
    esac
    die "refusing to drain $NODE: $PEER is still drained or not serving; $NODE keeps serving"
  done
}

# No grep -q behind a pipe: under pipefail its early exit can fail the writer.
zone_has() { grep -E '^@[[:space:]]+[0-9]+[[:space:]]+IN[[:space:]]+A' "$ZONE_FILE" 2>/dev/null | grep -w "$(node_ip "$1")" >/dev/null; }

app_exec() { docker exec "$APP" sh -c "$1"; }

# --------------------------------------------------------------------------
cmd_status() {
  log "edge: dns-drain files: $(cd "$ZONE_DIR" 2>/dev/null && ls drain.* 2>/dev/null | tr '\n' ' ' || true)"
  log "edge: caddy drain flag for $NODE: $([ -f "$CADDY_DRAIN_DIR/$NODE" ] && echo ON || echo off)"
  log "edge: ai-drain (soft) flag for $NODE: $([ -f "$AI_DRAIN_MARKER" ] && echo ON || echo off)"
  log "edge: CPU steal shed for $NODE: $([ -f "$STEAL_SHED_MARKER" ] && echo ON || echo off)"
  log "edge: zone apex A: $(grep -E '^@[[:space:]]+[0-9]+[[:space:]]+IN[[:space:]]+A' "$ZONE_FILE" 2>/dev/null | awk '{print $NF}' | tr '\n' ' ')"
  local since
  if since="$(app_drain_since)"; then
    log "app: drain for $NODE: $([ -n "$since" ] && echo "ON since $since (no scheduled tasks start, AI turns are handed over)" || echo off)"
  else
    log "app: drain for $NODE: UNKNOWN (cannot read $APP)"
  fi
  for f in request ws-close status-next.json status-server.json; do
    printf '  %-20s %s\n' "$f" "$(app_exec "cat $APP_DRAIN_DIR/$f 2>/dev/null" 2>/dev/null || echo '-')"
  done
}

# Run on BOTH boxes before draining <target>: each box vouches for itself.
# The image arrives right before the preflight: the S1 -> S2 relay (gunzip,
# then containerd unpacking and writing several GB next to the live app) can
# freeze the renderer for seconds after the load returns (prod 2026-12-18
# 12:56:23, r1218j try 1: S2 /_ha/ready answered renderer-deadline 4 s after
# the relay finished; the one-shot canary refused the deploy). Traffic moves
# only onto an app that passed the DB-backed probe PREFLIGHT_STEADY times in a
# row (PREFLIGHT_POLL s apart) and then the edge canary. A failure restarts the
# run; with no steady run after PREFLIGHT_SETTLE_MAX s the preflight refuses
# (nothing changed yet).
PREFLIGHT_STEADY="${HA_PREFLIGHT_STEADY:-3}"
PREFLIGHT_POLL="${HA_PREFLIGHT_POLL:-2}"
PREFLIGHT_SETTLE_MAX="${HA_PREFLIGHT_SETTLE_MAX:-120}"
settle_ready() {
  local start=$SECONDS streak=0 probes_failed=0 canaries_failed=0
  while :; do
    if [ -f "$STEAL_SHED_MARKER" ]; then
      wait_for_shed_release "$NODE"
      # Start a fresh readiness run once capacity is back.
      start=$SECONDS streak=0
    fi
    if local_probe; then
      streak=$((streak + 1))
    else
      streak=0
      probes_failed=$((probes_failed + 1))
    fi
    if [ "$streak" -ge "$PREFLIGHT_STEADY" ]; then
      if bash scripts/ha-edge-canary.sh; then
        [ ! -f "$STEAL_SHED_MARKER" ] || continue
        if [ $((probes_failed + canaries_failed)) -gt 0 ]; then
          log "app: steadily ready after $((SECONDS - start)) s ($probes_failed failed probes, $canaries_failed failed canaries first)"
        fi
        return 0
      fi
      streak=0
      canaries_failed=$((canaries_failed + 1))
    fi
    [ ! -f "$STEAL_SHED_MARKER" ] || continue
    if [ $((SECONDS - start)) -ge "$PREFLIGHT_SETTLE_MAX" ]; then
      log "app: no steady readiness within ${PREFLIGHT_SETTLE_MAX} s ($probes_failed failed probes, $canaries_failed failed canaries)"
      return 1
    fi
    sleep "$PREFLIGHT_POLL"
  done
}

cmd_preflight() {
  local target="$1" other
  check_node "$target"
  retry_probe bash scripts/ha-edge-canary.sh --rollout-config || die "release-aware edge routing is required on both nodes"
  other="$([ "$target" = "$NODE" ] && echo "$PEER" || echo "$NODE")"
  [ -f "$ZONE_DIR/drain.$other" ] && die "$other is drained in DNS on this box: never drain both nodes"
  if [ "$other" = "$NODE" ]; then
    [ -f "$CADDY_DRAIN_DIR/$NODE" ] && die "this box ($NODE) is drained at Caddy: never drain both nodes"
    settle_ready || die "this box's app ($APP_URL) is not steadily ready (DB-backed probe and edge canary): refusing to move traffic onto it"
    log "preflight OK: $NODE healthy and serving, ready to take $target's traffic"
  else
    log "preflight OK: no conflicting drain on $NODE"
  fi
}

cmd_edge_on() {
  local target="$1"
  check_node "$target"
  if [ "$target" = "$NODE" ]; then
    if [ "${HA_DRAIN_SKIP_PEER_CHECK:-0}" = "1" ]; then
      log "WARN: peer check skipped (HA_DRAIN_SKIP_PEER_CHECK=1)"
    else
      wait_for_serving_peer
    fi
  fi
  mark_drain "$ZONE_DIR/drain.$target" || die "cannot write the DNS drain for $target"
  if [ "$target" = "$NODE" ]; then
    mkdir -p "$CADDY_DRAIN_DIR"
    mark_drain "$CADDY_DRAIN_DIR/$NODE" "$(date -u +%FT%TZ)" || die "cannot write the Caddy drain for $NODE"
    log "caddy: new requests for $NODE now go to $PEER"
  fi
  # The health daemon re-renders within one CHECK_INTERVAL (2 s default; 30 s cap covers legacy 10 s daemons).
  for _ in $(seq 1 30); do
    zone_has "$target" || { log "dns: $target removed from this box's zone"; return 0; }
    sleep 1
  done
  log "WARN: $target still in this box's zone after 30 s (health daemon down?)"
}

cmd_edge_off() {
  local target="$1" wait="${2:-}" i
  check_node "$target"
  if [ "$target" = "$NODE" ]; then
    if [ -f "$CADDY_DRAIN_DIR/$NODE" ]; then
      warm_up || die "required warm-up page failed; keeping $NODE drained"
      stage_running_assets || die "running release assets could not be staged; keeping $NODE drained"
      retry_probe local_probe || die "this box's app fails the DB-backed probe after warm-up; keeping $NODE drained"
    fi
    retry_probe bash scripts/ha-edge-canary.sh || die "edge canary failed; keeping $NODE drained"
    clear_app_drain
    rm -f "$CADDY_DRAIN_DIR/$NODE" "$AI_DRAIN_MARKER"
    if [ -f "$STEAL_SHED_MARKER" ]; then
      log "caddy: $NODE deploy drain lifted; held peer-first by CPU steal shedding (returns automatically on release)"
    else
      log "caddy: $NODE serves its own traffic again"
    fi
  fi
  rm -f "$ZONE_DIR/drain.$target"
  [ "$wait" = "--wait" ] || return 0
  # Re-added after RISE_THRESHOLD (2) passing probes (~4-6 s at 2 s sweep; 90 s cap covers legacy 10 s daemons).
  # If target is held by CPU steal shedding (healthy, with X-HA-Shed: host-cpu-steal),
  # ha-dns-health keeps it out of the zone while the peer serves and restores it
  # automatically as soon as steal-shed.py removes shed.<target>.
  for i in $(seq 1 90); do
    zone_has "$target" && { log "dns: $target back in this box's zone"; return 0; }
    if [ "$target" = "$NODE" ] || [ $((i % 5)) -eq 1 ]; then
      if target_is_steal_shed "$target"; then
        log "dns: $target deploy drain lifted; held out of DNS by CPU steal shedding (returns automatically on release)"
        return 0
      fi
    fi
    sleep 1
  done
  log "WARN: $target not back in this box's zone after 90 s (probe failing?)"
  return 1
}

# Both Hostinger boxes see hypervisor CPU steal bursts right after :00:00 UTC
# (peaks :00:02-:00:11, gone by :00:25; ha/README.md "Top-of-hour CPU
# steal"). The swap makes a freshly started renderer the only origin, still
# rendering its first pages. 2026-12-18 r1218b swapped at 03:59:46: from
# 03:59:59 to 04:00:11 its renderer froze 1.1-4.4 s at a time (39-88 % steal)
# and the guest-lead lookups behind it answered 57 users with 503. Hand over
# only once the burst is over, and not in the last minutes before it: the new
# renderer stalled up to 27 s after that handoff.
# Smaller bursts follow every 5-minute boundary: S1's app logged 232 steal
# lags on 2026-12-17/18, 161 of them in the first 40 s after a :x0/:x5 minute.
# r1218d handed over at 06:14:01 and the new renderer froze 1.2-2.0 s at
# 06:15:03-08 (56-69 % steal; guest-lead deadline misses, 25P03). So the
# handoff also keeps clear of every 5-minute boundary.
# Prints the seconds to wait for a given second of the hour (0-3599).
SWAP_QUIET_BEFORE="${HA_SWAP_QUIET_BEFORE:-180}"
SWAP_QUIET_AFTER="${HA_SWAP_QUIET_AFTER:-30}"
SWAP_PULSE_PERIOD="${HA_SWAP_PULSE_PERIOD:-300}"
SWAP_PULSE_BEFORE="${HA_SWAP_PULSE_BEFORE:-75}"
SWAP_PULSE_AFTER="${HA_SWAP_PULSE_AFTER:-40}"
swap_second_quiet() {
  local s=$(( $1 % 3600 )) p=$(( $1 % SWAP_PULSE_PERIOD ))
  (( s >= 3600 - SWAP_QUIET_BEFORE || s < SWAP_QUIET_AFTER )) && return 1
  (( p >= SWAP_PULSE_PERIOD - SWAP_PULSE_BEFORE || p < SWAP_PULSE_AFTER )) && return 1
  return 0
}
hourly_steal_wait() {
  local s="$1" wait=0
  while ! swap_second_quiet $(( s + wait )); do
    wait=$(( wait + 1 ))
    (( wait < 3600 )) || { echo 0; return 0; }
  done
  echo "$wait"
}

# The clock window only covers the bursts we have seen recur. Read the steal
# itself right before the handoff: /proc/stat over 2 s, up to 6 tries 10 s
# apart while it stays above HA_SWAP_MAX_STEAL_PCT. The shed controller and
# steady readiness checks still gate admission after these quick samples.
SWAP_MAX_STEAL_PCT="${HA_SWAP_MAX_STEAL_PCT:-20}"
host_steal_pct() {
  local a b
  a="$(awk '/^cpu /{t=0; for(i=2;i<=NF;i++) t+=$i; print t, $9}' /proc/stat)"
  sleep 2
  b="$(awk '/^cpu /{t=0; for(i=2;i<=NF;i++) t+=$i; print t, $9}' /proc/stat)"
  awk -v a="$a" -v b="$b" 'BEGIN { split(a, x, " "); split(b, y, " "); d = y[1] - x[1];
    print (d > 0) ? int(100 * (y[2] - x[2]) / d) : 0 }'
}

wait_past_hourly_steal() {
  local wait steal attempt
  wait="$(hourly_steal_wait $(( $(date -u +%s) % 3600 )))"
  if (( wait > 0 )); then
    log "swap: waiting ${wait}s so the new app does not become the only origin in a CPU-steal burst (top of the hour or a 5-minute boundary)"
    sleep "$wait"
  fi
  for attempt in 1 2 3 4 5 6; do
    steal="$(host_steal_pct)"
    (( steal <= SWAP_MAX_STEAL_PCT )) && { log "swap: host CPU steal ${steal}%"; return 0; }
    log "swap: host CPU steal ${steal}% > ${SWAP_MAX_STEAL_PCT}% (try $attempt/6)"
    [ "$attempt" = 6 ] || sleep 10
  done
  log "WARN swap: host CPU steal stayed above ${SWAP_MAX_STEAL_PCT}% for a minute; checking shed state and steady readiness"
}

# Hand the traffic from <to> back to <from> in one step (between the two node
# rolls): <from> runs the new build, <to> still the old one. Run on <from>'s
# box first, then on <to>'s, so the mixed-build window is one SSH round trip.
# DNS may publish both for one rise interval (never-dark guard); Caddy on both
# boxes already sends new requests to <from> meanwhile.
cmd_swap() {
  local from="$1" to="$2" soft="${3:-}"
  check_node "$from"; check_node "$to"
  [ "$from" != "$to" ] || die "swap needs two different nodes"
  if [ "$NODE" = "$from" ]; then
    settle_ready || die "this box's app is not steadily ready; refusing the swap"
    warm_up || die "required warm-up page failed; refusing the swap"
    stage_running_assets || die "running release assets could not be staged; refusing the swap"
    wait_for_shed_release "$NODE"
    wait_past_hourly_steal
    settle_ready || die "this box's app is not steadily ready after warm-up; refusing the swap"
    rm -f "$CADDY_DRAIN_DIR/$NODE" "$AI_DRAIN_MARKER"
    log "caddy: $NODE serves its own traffic again"
  fi
  if [ "$NODE" = "$to" ]; then
    # $from's box ran its half first and must already serve its own traffic.
    wait_for_serving_peer
    mkdir -p "$CADDY_DRAIN_DIR"
    if [ "$soft" = --soft ]; then
      mark_drain "$AI_DRAIN_MARKER" "$(date -u +%FT%TZ)" || die "cannot write the soft drain for $NODE"
      log "caddy: new AI runs for $NODE now start on $PEER; $NODE keeps serving the rest"
    else
      mark_drain "$CADDY_DRAIN_DIR/$NODE" "$(date -u +%FT%TZ)" || die "cannot write the Caddy drain for $NODE"
      log "caddy: new requests for $NODE now go to $PEER"
    fi
  fi
  rm -f "$ZONE_DIR/drain.$from"
  if [ "$soft" = --soft ]; then
    log "dns: $from back in rotation, $to stays in rotation (soft drain)"
    return 0
  fi
  mark_drain "$ZONE_DIR/drain.$to" || die "cannot write the DNS drain for $to"
  log "dns: drain moved from $from to $to"
}

# Both processes must report fresh status before the deploy can declare idle.
# Prints "<verdict> <busy> <wsClients> <hubDrained> <summary>" (see
# scripts/ha-drain-policy.py); $1 = seconds since the drain request.
app_busy() {
  app_exec "cat $APP_DRAIN_DIR/status-next.json 2>/dev/null; echo; cat $APP_DRAIN_DIR/status-server.json 2>/dev/null" 2>/dev/null |
    python3 "$DRAIN_POLICY" --elapsed "${1:-0}" --stall "$DRAIN_STALL" --max-wait "$DRAIN_MAX_WAIT"
}

# Fallback for an image without the drain code: threads streaming at drain
# start must leave streaming/aborting. Prints how many still do. Rows older
# than 20 min are skipped: a run never lives that long (900 s maxDuration),
# so those are stale leftovers of killed processes, not work in flight.
db_streaming() {
  [ -n "$PG_CONTAINER" ] || return 1
  docker exec "$PG_CONTAINER" psql -U postgres -d "$PG_DB" -Atc \
    "select count(*) from chat_threads where id in ($1) and streaming_state in ('streaming','aborting')" 2>/dev/null
}

app_intentionally_stopped() {
  [ "$(docker inspect -f '{{.State.Status}}' "$APP" 2>/dev/null)" = exited ] || return 1
  [ -f "$CADDY_DRAIN_DIR/$NODE" ] && [ -f "$ZONE_DIR/drain.$NODE" ] ||
    die "app is stopped but $NODE is not drained at both Caddy and DNS"
  peer_edge_serves_own_retry || die "app is stopped and $PEER is not serving its own traffic"
  log "app: $APP is stopped and $PEER is serving; no work to drain"
}

request_app_drain() {
  local requested existing
  requested="$(date -u +%FT%TZ)" || return 1
  if [ -n "${HA_ROLLOUT_TOKEN:-}" ]; then
    existing="$(app_drain_since)" || return 1
    if [ -n "$existing" ]; then
      if rollout_owned "$APP_DRAIN_RECEIPT" && [ "$existing" = "$(sed -n '2p' "$APP_DRAIN_RECEIPT")" ]; then
        app_exec "rm -f $APP_DRAIN_DIR/ws-close"
        return
      fi
      return 0
    fi
    mkdir -p "$CADDY_DRAIN_DIR" &&
      rm -f "$APP_DRAIN_RECEIPT" &&
      write_rollout_marker "$APP_DRAIN_RECEIPT" "$requested" || return 1
  else
    rm -f "$APP_DRAIN_RECEIPT" || return 1
  fi
  app_exec "mkdir -p $APP_DRAIN_DIR && rm -f $APP_DRAIN_DIR/ws-close && printf '%s\n' '$requested' > $APP_DRAIN_DIR/request"
}

cmd_app_wait() {
  docker inspect "$APP" >/dev/null 2>&1 || { log "no $APP container: nothing to drain"; return 0; }
  if app_intentionally_stopped; then return 0; fi
  [ -f "$DRAIN_POLICY" ] || die "missing $DRAIN_POLICY (sync it with this script)"
  request_app_drain ||
    die "cannot write the drain request into $APP"
  log "app: drain requested in $APP (waits while work progresses; stall limit ${DRAIN_STALL}s, ceiling ${DRAIN_MAX_WAIT}s, stable ${DRAIN_STABLE}s)"

  local start now elapsed zero_since="" mode="" snapshot="" line verdict busy ws parts last_log=0 supports_status=0
  local last_status past_stall_logged=0
  if app_exec "test -f /app/src/vibe/platforms/web/drain.ts"; then
    supports_status=1
  fi
  start="$(date +%s)"
  last_status="$start"
  while :; do
    if rollout_stopped; then
      clear_app_drain
      die "the rollout was stopped; leaving the app running"
    fi
    now="$(date +%s)"
    elapsed=$((now - start))
    verdict=""
    line="$(app_busy "$elapsed" || true)"
    if [ -n "$line" ] && [ "${line%% *}" != unknown ]; then
      mode=app
      supports_status=1
      last_status="$now"
      read -r verdict busy ws _ parts <<<"$line"
    elif [ "$supports_status" = 1 ]; then
      mode=app
      busy="?"; ws="?"; parts="waiting for both drain status files"
      # No fresh status = no progress signal at all.
      [ $((now - last_status)) -ge "$DRAIN_STALL" ] &&
        die "drain stalled: no fresh drain status from $APP for ${DRAIN_STALL}s; leaving the app running"
    elif [ -z "$mode" ] && [ "$elapsed" -lt 10 ]; then
      sleep "$DRAIN_POLL"; continue
    else
      if [ "$mode" != db ]; then
        mode=db
        [ -n "$PG_CONTAINER" ] || die "no PostgreSQL container for the legacy drain check"
        snapshot="$(docker exec "$PG_CONTAINER" psql -U postgres -d "$PG_DB" -Atc \
          "select string_agg(quote_literal(id::text), ',') from chat_threads where streaming_state in ('streaming','aborting') and updated_at > now() - interval '20 minutes'" 2>/dev/null)" ||
          die "could not read active threads for the legacy drain check"
        log "app: no drain status from $APP (image without drain support): DB fallback, ${snapshot:+$(echo "$snapshot" | tr ',' '\n' | wc -l) thread(s) streaming at start, }min wait ${FALLBACK_MIN}s, fixed timeout ${DRAIN_STALL}s"
      fi
      busy=0; ws="?"; parts="db"
      if [ -n "$snapshot" ]; then
        busy="$(db_streaming "$snapshot")" || die "could not check whether legacy streams finished"
      fi
      [ "$elapsed" -lt "$FALLBACK_MIN" ] && [ "$busy" = 0 ] && parts="db min-wait"
      # Legacy images report no progress: keep the old fixed timeout.
      [ "$busy" != 0 ] && [ "$elapsed" -ge "$DRAIN_STALL" ] && verdict=stalled
    fi

    if [ "$busy" = 0 ] && { [ "$mode" = app ] || [ "$elapsed" -ge "$FALLBACK_MIN" ]; }; then
      [ -n "$zero_since" ] || zero_since="$now"
      if [ $((now - zero_since)) -ge "$DRAIN_STABLE" ]; then
        log "app: idle for ${DRAIN_STABLE}s after ${elapsed}s (${parts})"
        break
      fi
    else
      zero_since=""
    fi
    case "$verdict" in
    stalled)
      die "drain stalled after ${elapsed}s: work without progress for >= ${DRAIN_STALL}s (likely leaked: see STALLED[...]) busy=${busy} ${parts}; leaving the app running" ;;
    ceiling)
      die "drain ceiling ${DRAIN_MAX_WAIT}s reached while work still progresses (HA_DRAIN_MAX_WAIT / --drainMaxWait) busy=${busy} ${parts}; leaving the app running" ;;
    esac
    if [ "$past_stall_logged" = 0 ] && [ "$elapsed" -ge "$DRAIN_STALL" ]; then
      past_stall_logged=1
      log "WARN: app: still draining after ${elapsed}s: every remaining item shows recent progress, waiting up to the ${DRAIN_MAX_WAIT}s ceiling"
    fi
    # Every 15 s for the first 5 min, then every minute (long agent runs).
    if [ $((now - last_log)) -ge "$([ "$elapsed" -lt 300 ] && echo 15 || echo 60)" ]; then
      last_log="$now"
      log "app: waiting (${elapsed}s) busy=${busy} wsClients=${ws} ${parts}"
    fi
    sleep "$DRAIN_POLL"
  done

  # Work done: move the WebSocket clients to the peer now, while this app is
  # still up (a recreate would drop them with a bare 1006 instead).
  app_exec "date -u +%FT%TZ > $APP_DRAIN_DIR/ws-close" || die "cannot request WebSocket migration"
  if [ "$supports_status" = 0 ]; then
    log "legacy drain: no app status available to confirm WebSocket migration"
    sleep "$WS_GRACE"
    return 0
  fi
  local hub_drained hub_seen=0
  for _ in $(seq 1 "$WS_GRACE"); do
    sleep 1
    line="$(app_busy 0 || true)"
    [ -n "$line" ] && [ "${line%% *}" != unknown ] || continue
    hub_seen=1
    read -r _ busy ws hub_drained parts <<<"$line"
    [ "$busy" = 0 ] || die "new work appeared during WebSocket migration; leaving the app running"
    if [ "$hub_drained" = 1 ]; then
      log "app: WS hub acknowledged the 1012 sweep and has zero clients"
      return 0
    fi
  done
  # The hub force-terminates sockets that ignore the 1012 close frame (it logs
  # how many, by client class and age), so leftovers here are never fatal: the
  # recreate drops them. Only an unreachable hub (no fresh status) fails.
  if [ "$hub_seen" = 1 ]; then
    log "WARN: WS hub still reports ${ws:-unknown} client(s) after ${WS_GRACE}s; continuing (stragglers are force-closed by the hub, the recreate drops the rest)"
    return 0
  fi
  die "WS hub unreachable: no fresh drain status within ${WS_GRACE}s of the 1012 sweep request"
}

# The edge's ACTIVE config (Caddy admin API, read-only) must carry the
# ai-drain route; the routing files are activated separately from app deploys.
# HA_AI_DRAIN_SUPPORTED=0|1 overrides the check (tests, a dead admin API).
ai_drain_supported() {
  case "${HA_AI_DRAIN_SUPPORTED:-}" in
    1) return 0 ;;
    0) return 1 ;;
  esac
  local caddy pid
  case "$NODE" in
    s1) caddy="${HA_CADDY_CONTAINER:-caddy-caddy-1}" ;;
    *) caddy="${HA_CADDY_CONTAINER:-caddy}" ;;
  esac
  pid="$(docker inspect -f '{{.State.Pid}}' "$caddy" 2>/dev/null)" || return 1
  [ -n "$pid" ] && [ "$pid" != 0 ] || return 1
  nsenter -t "$pid" -n curl --noproxy '*' -fsS --connect-timeout 2 --max-time 4 \
    http://127.0.0.1:2019/config/ 2>/dev/null | grep -F "/ai-drain.$NODE" >/dev/null
}

# The soft drain's verdict: only AI work older than the soft drain counts.
app_soft_busy() {
  app_exec "cat $APP_DRAIN_DIR/status-next.json 2>/dev/null; echo; cat $APP_DRAIN_DIR/status-server.json 2>/dev/null" 2>/dev/null |
    python3 "$DRAIN_POLICY" --soft --elapsed "${1:-0}" --stall "$DRAIN_STALL" --max-wait "$DRAIN_MAX_WAIT"
}

cmd_soft_undrain() {
  # Steal shedding owns shed.<node> (DNS withdrawal), not ai-drain.<node> or
  # the app's cron drain request. Keep the full-drain guard when the node is
  # already in full drain; when only soft-drained, lift the soft markers so
  # cron does not stay paused indefinitely after an aborted soft drain.
  if [ -f "$CADDY_DRAIN_DIR/$NODE" ]; then
    require_unshed "$NODE"
  fi
  rm -f "$AI_DRAIN_MARKER"
  cmd_app_undrain
  log "soft drain: $NODE starts its own AI runs again"
}

soft_abort() {
  cmd_soft_undrain
  die "$1"
}

# Keep serving, hand new AI runs to the peer, wait for the older AI work.
cmd_soft_drain() {
  docker inspect "$APP" >/dev/null 2>&1 || { log "no $APP container: nothing to soft-drain"; return 0; }
  if app_intentionally_stopped; then return 0; fi
  [ -f "$DRAIN_POLICY" ] || die "missing $DRAIN_POLICY (sync it with this script)"
  # A previous rollout may have left these flags after the independent CPU
  # steal hold cleared. Keep them in place and use the normal full app drain.
  if [ -f "$CADDY_DRAIN_DIR/$NODE" ]; then
    [ -f "$ZONE_DIR/drain.$NODE" ] ||
      die "soft drain needs $NODE serving or drained at both Caddy and DNS"
    peer_edge_serves_own_retry || die "cannot reuse the existing drain: $PEER is not serving its own traffic"
    log "soft drain skipped: $NODE is already drained at Caddy and DNS; the full drain waits for existing work"
    return 0
  fi
  if ! retry_probe ai_drain_supported; then
    log "soft drain skipped: this edge's active config has no ai-drain route (install edge-lb/routing/ingress.caddy); the full drain waits for the AI work"
    return 0
  fi
  peer_edge_serves_own_retry || die "soft drain refused: $PEER is not serving its own traffic; $NODE keeps everything"
  mkdir -p "$CADDY_DRAIN_DIR"
  mark_drain "$AI_DRAIN_MARKER" "$(date -u +%FT%TZ)" || die "cannot write the soft drain for $NODE"
  request_app_drain ||
    soft_abort "cannot write the drain request into $APP"
  log "soft drain: new AI runs for $NODE start on $PEER; $NODE keeps serving everything else (stall limit ${DRAIN_STALL}s, ceiling ${DRAIN_MAX_WAIT}s)"

  local start now elapsed line verdict busy parts last_status last_log=0 last_peer_check peer_failures=0
  start="$(date +%s)"
  last_status="$start"
  last_peer_check="$start"
  while :; do
    ! rollout_stopped || soft_abort "soft drain ended: the rollout was stopped"
    now="$(date +%s)"
    elapsed=$((now - start))
    line="$(app_soft_busy "$elapsed" || true)"
    verdict="${line%% *}"
    if [ -z "$line" ] || [ "$verdict" = unknown ]; then
      [ $((now - last_status)) -ge "$DRAIN_STALL" ] &&
        soft_abort "soft drain stalled: no fresh drain status from $APP for ${DRAIN_STALL}s"
      sleep "$DRAIN_POLL"; continue
    fi
    last_status="$now"
    read -r verdict busy _ _ parts <<<"$line"
    case "$verdict" in
    idle)
      log "soft drain: no AI work from before it is left after ${elapsed}s"
      return 0 ;;
    stalled)
      soft_abort "soft drain stalled after ${elapsed}s: AI work without progress for >= ${DRAIN_STALL}s (see STALLED[...]) busy=${busy} ${parts}" ;;
    ceiling)
      soft_abort "soft drain ceiling ${DRAIN_MAX_WAIT}s reached while AI work still progresses busy=${busy} ${parts}" ;;
    esac
    # The peer takes this node's new AI runs: it must keep serving.
    if [ $((now - last_peer_check)) -ge "$SOFT_PEER_CHECK_EVERY" ]; then
      last_peer_check="$now"
      if probe "$PEER"; then
        peer_failures=0
      else
        peer_failures=$((peer_failures + 1))
        log "soft drain: $PEER readiness failed ($peer_failures/3)"
        [ "$peer_failures" -ge 3 ] && soft_abort "soft drain aborted: $PEER stopped serving; $NODE starts its own AI runs again"
      fi
    fi
    if [ $((now - last_log)) -ge "$([ "$elapsed" -lt 300 ] && echo 15 || echo 60)" ]; then
      last_log="$now"
      log "soft drain: waiting (${elapsed}s) ai=${busy} ${parts}"
    fi
    sleep "$DRAIN_POLL"
  done
}

# When the drain of this node's app was requested; empty when it is not.
app_drain_since() {
  # No pipe: under pipefail an early reader exit counts as an unreadable drain.
  app_exec "test ! -e $APP_DRAIN_DIR/request || cat $APP_DRAIN_DIR/request" 2>/dev/null
}

# Clear app drain before resuming admission, including any WebSocket close request.
clear_app_drain() {
  local since
  since="$(app_drain_since)" || die "cannot read the drain request of $APP; $NODE stays as it is"
  app_exec "rm -f $APP_DRAIN_DIR/request $APP_DRAIN_DIR/ws-close && test ! -e $APP_DRAIN_DIR/request && test ! -e $APP_DRAIN_DIR/ws-close" >/dev/null 2>&1 ||
    die "cannot clear the drain request of $APP; $NODE stays as it is"
  rm -f "$APP_DRAIN_RECEIPT" || die "cannot remove the app drain receipt"
  if [ -n "$since" ]; then
    log "app: lifted the drain left since $since; scheduled tasks and AI turns run on $NODE again"
  fi
}

cmd_rollout_recover() {
  local holder="${HA_ROLLOUT_RECOVERY_DIR:?run recover through ha-rollout-lock.sh}/holder"
  local full="$CADDY_DRAIN_DIR/$NODE" dns="$ZONE_DIR/drain.$NODE"
  local peer_dns="$ZONE_DIR/drain.$PEER" marker since
  for marker in "$full" "$dns" "$peer_dns" "$AI_DRAIN_MARKER" "$APP_DRAIN_RECEIPT"; do
    [ ! -e "$marker.rollout-pending" ] || rm -f "$marker.rollout-pending" || die "could not clear interrupted marker write"
  done
  # The peer has its own recovery service; local DNS probes gate its return.
  if rollout_owned "$peer_dns"; then
    rm -f "$holder" "$peer_dns" || die "could not clear the abandoned DNS drain for $PEER"
    log "recovered abandoned rollout DNS drain for $PEER"
  fi
  for marker in "$full" "$dns" "$AI_DRAIN_MARKER" "$APP_DRAIN_RECEIPT"; do
    rollout_owned "$marker" && break
  done
  rollout_owned "$marker" || return 0
  rm -f "$holder" || die "could not invalidate the abandoned rollout"
  if ! local_probe; then
    # Readiness is retried by the timer. In particular, never restart a fenced
    # app or bypass the writer check while a host is coming back.
    return 0
  fi
  if rollout_owned "$APP_DRAIN_RECEIPT"; then
    since="$(app_drain_since)" || die "cannot read the app drain during rollout recovery"
    if [ "$since" = "$(sed -n '2p' "$APP_DRAIN_RECEIPT")" ]; then
      clear_app_drain
    else
      rm -f "$APP_DRAIN_RECEIPT" || die "cannot remove the stale app drain receipt"
    fi
  fi
  for marker in "$full" "$dns" "$AI_DRAIN_MARKER"; do
    if rollout_owned "$marker"; then
      rm -f "$marker" || die "could not clear abandoned rollout marker $marker"
    fi
  done
  log "recovered abandoned rollout drain; $NODE is ready"
}

cmd_app_undrain() {
  if [ -f "$CADDY_DRAIN_DIR/$NODE" ]; then
    require_unshed "$NODE"
  fi
  clear_app_drain
  log "app: drain request removed"
}

archive_app_logs() (
  umask 077
  local dir="${LOG_ARCHIVE_DIR:-$PWD/logs}" keep="${LOG_ARCHIVE_KEEP:-30}" out
  local days="${LOG_ARCHIVE_DAYS:-14}"
  docker inspect "$APP" >/dev/null 2>&1 || return 0
  mkdir -p "$dir" || return 1
  out="$dir/app-$(date -u +%Y%m%d-%H%M%S).log"
  # Never overwrite an earlier archive, including a replacement in the same second.
  [ ! -e "$out.gz" ] && (set -o noclobber; : > "$out") || return 1
  {
    printf '# archived_at=%s container=%s\n' "$(date -u +%FT%TZ)" "$APP"
    docker inspect --format '# started_at={{.State.StartedAt}} status={{.State.Status}} restart_count={{.RestartCount}} oom_killed={{.State.OOMKilled}} exit_code={{.State.ExitCode}} revision={{index .Config.Labels "org.opencontainers.image.revision"}}' "$APP" ||
      printf '# container state capture failed\n'
    docker logs --timestamps "$APP" || printf '# container log capture failed\n'
  } > "$out" 2>&1
  gzip "$out" || return 1
  # Keep the newest $keep and everything younger than $days days: several
  # deploys a day would push a week of history out of a plain count.
  ls -1t "$dir"/app-*.log.gz 2>/dev/null | tail -n +$((keep + 1)) |
    xargs -r -I{} find {} -mtime +"$days" -delete
)

# HA_HANDOFF_WAIT=1 (`ops-deploy --mode=rollback`): a shed peer pauses the
# handoff until its release, as in a coordinated roll. Otherwise it refuses.
require_serving_peer() {
  ! rollout_stopped || die "the rollout was stopped; keeping $NODE running"
  if [ "${HA_HANDOFF_WAIT:-0}" = 1 ]; then
    wait_for_serving_peer
  else
    peer_edge_serves_own_retry --required || die "$PEER is not serving its own traffic; keeping $NODE running"
    require_unshed "$PEER"
  fi
  ! rollout_stopped || die "the rollout was stopped; keeping $NODE running"
}

cmd_replacement_drain() {
  local was_drained=0
  [ ! -f "$CADDY_DRAIN_DIR/$NODE" ] || was_drained=1
  # A replacement needs the peer even if another operation allows overriding
  # its peer check. Run the drain steps in a subshell so their failures can
  # restore the original admission state before returning to the caller.
  require_serving_peer
  if (
    cmd_soft_drain && cmd_edge_on "$NODE" && cmd_app_wait &&
    require_serving_peer
  ); then
    return 0
  fi
  if [ "$was_drained" = 0 ] && { [ -f "$CADDY_DRAIN_DIR/$NODE" ] || [ -f "$AI_DRAIN_MARKER" ]; }; then
    (cmd_edge_off "$NODE") || true
  fi
  die "replacement drain failed before $NODE was recreated"
}

# ---- Caddy replacement (2026-12-27) --------------------------------------
# The 12-27 10:04 S2 recreate stopped Caddy with Docker's default 10 s
# SIGTERM deadline: relay and WebSocket connections still open at that moment
# were cut (EOF/reset rows at 10:05). A recreate is only allowed on a node that
# takes no traffic: drained at DNS and Caddy, the app's WebSocket clients moved
# to the peer, and no client connection left on :80/:443.
caddy_container() {
  case "$NODE" in
    s1) echo "${HA_CADDY_CONTAINER:-caddy-caddy-1}" ;;
    *) echo "${HA_CADDY_CONTAINER:-caddy}" ;;
  esac
}

# Established connections from clients on the public ports. The peer's relay,
# this box's own probes and loopback are not clients. HA_CADDY_CONN_CMD
# replaces the lookup (tests): it prints one peer address per line.
caddy_client_conns() {
  local caddy pid
  if [ -n "${HA_CADDY_CONN_CMD:-}" ]; then
    bash -c "$HA_CADDY_CONN_CMD"
    return
  fi
  caddy="$(caddy_container)"
  pid="$(docker inspect -f '{{.State.Pid}}' "$caddy" 2>/dev/null)" || return 1
  [ -n "$pid" ] && [ "$pid" != 0 ] || return 1
  nsenter -t "$pid" -n ss -Htn state established '( sport = :443 or sport = :80 )' |
    awk '{ print $NF }'
}

caddy_client_count() {
  local peers
  peers="$(caddy_client_conns)" || return 1
  awk -v self="$SELF_IP" -v peer="$PEER_IP" '
    { a = $0; sub(/:[0-9]+$/, "", a); gsub(/[\[\]]/, "", a) }
    a == "" || a == self || a == peer || a == "127.0.0.1" || a == "::1" { next }
    { n++ }
    END { print n + 0 }' <<<"$peers"
}

# Wait until no client connection is left. Progress rule as app-wait: a count
# that does not fall for DRAIN_STALL seconds fails (the caller restores
# admission); no extra deadline.
cmd_caddy_conns_wait() {
  local count last_count=-1 last_change now start stable_since=0
  start="$(date +%s)"; last_change="$start"
  while :; do
    count="$(caddy_client_count)" || die "cannot read client connections of the edge"
    now="$(date +%s)"
    if [ "$count" = 0 ]; then
      [ "$stable_since" != 0 ] || stable_since="$now"
      if [ $((now - stable_since)) -ge "$DRAIN_STABLE" ]; then
        log "caddy: no client connection left after $((now - start))s"
        return 0
      fi
    else
      stable_since=0
    fi
    if [ "$last_count" = -1 ] || [ "$count" -lt "$last_count" ]; then
      last_count="$count"; last_change="$now"
    elif [ $((now - last_change)) -ge "$DRAIN_STALL" ]; then
      die "caddy: $count client connection(s) did not fall for ${DRAIN_STALL}s; not replacing the edge"
    fi
    sleep "$DRAIN_POLL"
  done
}

# Docker deletes a container's log with the container. What the evidence job has
# not read by then is lost, and the peer reports the closed connections it relayed
# as unexplained (prod rd2tYTJhtZsaRY7f, 2026-12-28 11:24: 33 s, 5 sockets).
collect_edge_evidence() {
  local unit=ha-host-evidence.service
  systemctl cat "$unit" >/dev/null 2>&1 || { log "caddy: no evidence job here; its unread log lines go"; return 0; }
  # The job reads complete seconds only.
  sleep 2
  # The first start can join a run that began before the last connection closed.
  if systemctl start "$unit" && systemctl start "$unit"; then
    log "caddy: log collected"
  else
    log "WARN: evidence job failed; unread log lines of the old edge are lost"
  fi
}

# The only scripted way to recreate this box's Caddy. Refuses unless the node
# is drained and has no client connection; reads the compose project from the
# container's own labels (HA_CADDY_COMPOSE_DIR/_FILES/_SERVICE override).
cmd_caddy_recreate() {
  local caddy dir files service count f
  local -a compose=() list=()
  caddy="$(caddy_container)"
  [ -f "$CADDY_DRAIN_DIR/$NODE" ] && [ -f "$ZONE_DIR/drain.$NODE" ] ||
    die "refusing to recreate $caddy: $NODE is not drained at both Caddy and DNS (use caddy-replace)"
  count="$(caddy_client_count)" || die "cannot read client connections of the edge"
  [ "$count" = 0 ] || die "refusing to recreate $caddy: $count client connection(s) still open (use caddy-replace)"
  dir="${HA_CADDY_COMPOSE_DIR:-$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project.working_dir"}}' "$caddy" 2>/dev/null)}"
  files="${HA_CADDY_COMPOSE_FILES:-$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project.config_files"}}' "$caddy" 2>/dev/null)}"
  service="${HA_CADDY_SERVICE:-$(docker inspect -f '{{index .Config.Labels "com.docker.compose.service"}}' "$caddy" 2>/dev/null)}"
  [ -n "$dir" ] && [ -n "$files" ] && [ -n "$service" ] ||
    die "$caddy has no compose labels; set HA_CADDY_COMPOSE_DIR, HA_CADDY_COMPOSE_FILES and HA_CADDY_SERVICE"
  IFS=, read -ra list <<<"$files"
  for f in "${list[@]}"; do compose+=(-f "$f"); done
  collect_edge_evidence
  log "caddy: stopping $caddy (no clients; graceful stop up to ${DRAIN_STALL}s)"
  docker stop -t "$DRAIN_STALL" "$caddy" >/dev/null || die "cannot stop $caddy"
  docker compose --project-directory "$dir" "${compose[@]}" up -d --no-deps --force-recreate "$service" ||
    die "recreate of $service failed; $NODE stays drained, peer serves"
  log "caddy: $service recreated"
}

cmd_caddy_replace() {
  local was_drained=0
  [ ! -f "$CADDY_DRAIN_DIR/$NODE" ] || was_drained=1
  if ! { cmd_replacement_drain && cmd_caddy_conns_wait; }; then
    if [ "$was_drained" = 0 ] && { [ -f "$CADDY_DRAIN_DIR/$NODE" ] || [ -f "$AI_DRAIN_MARKER" ]; }; then
      (cmd_edge_off "$NODE") || true
    fi
    die "caddy replacement stopped before $NODE's edge was recreated; $NODE serves again"
  fi
  cmd_caddy_recreate || die "caddy recreate failed; $NODE stays drained and the peer serves (fix, then run caddy-replace again)"
  # edge-off warms the app, runs the canary through the new edge and only then
  # lifts the drains.
  cmd_edge_off "$NODE" --wait || die "edge canary failed after the recreate; $NODE stays drained"
  log "caddy replaced on $NODE and back in rotation"
}

verb="${1:-status}"; shift || true
# Asset staging reads and compares every release chunk (~40% of a vCPU for
# minutes) next to the live app: run it at CPU weight 1 so the app's event
# loop never waits behind it. A plain nice does nothing against the app here:
# a deploy SSH session lives in user.slice, a cgroup sibling of system.slice
# with the same weight, and autogroup limits nice to the session (prod
# vF2XySrZjrjP8ifx 2026-12-20: 9.6 s renderer stall during a deploy load).
low_priority() {
  if command -v systemd-run >/dev/null 2>&1; then
    systemd-run --scope --quiet --collect -p CPUWeight=1 -p IOWeight=1 --nice=19 "$@"
  else
    nice -n 19 "$@"
  fi
}
stage_running_assets() {
  low_priority python3 scripts/ha-stage-next-assets.py "$APP" --running "$(dirname "$CADDY_DRAIN_DIR")"
}
case "$verb" in
status) cmd_status ;;
preflight) cmd_preflight "${1:?node}" ;;
require-serving-peer) require_serving_peer ;;
wait-ready) settle_ready || die "$NODE app did not become steadily ready" ;;
edge-drained) test -f "$CADDY_DRAIN_DIR/$NODE" ;;
replacement-drain) cmd_replacement_drain ;;
caddy-replace) cmd_caddy_replace ;;
caddy-recreate) cmd_caddy_recreate ;;
caddy-conns-wait) cmd_caddy_conns_wait ;;
archive-app) archive_app_logs ;;
stage-assets) low_priority python3 scripts/ha-stage-next-assets.py "$APP" "${1:?release image}" "$(dirname "$CADDY_DRAIN_DIR")" ;;
stage-running-assets) stage_running_assets ;;
edge-on) cmd_edge_on "${1:?node}" ;;
edge-off) cmd_edge_off "${1:?node}" "${2:-}" ;;
rollout-recover) cmd_rollout_recover ;;
swap) cmd_swap "${1:?from node}" "${2:?to node}" ;;
soft-swap) cmd_swap "${1:?from node}" "${2:?to node}" --soft ;;
soft-drain) cmd_soft_drain ;;
soft-undrain) cmd_soft_undrain ;;
ai-drain-supported) if retry_probe ai_drain_supported; then echo yes; else echo no; exit 1; fi ;;
steal-wait) hourly_steal_wait "${1:-$(( $(date -u +%s) % 3600 ))}" ;;
local-probe) if retry_probe local_probe; then echo ok; else echo fail; exit 1; fi ;;
app-wait) cmd_app_wait ;;
app-undrain) cmd_app_undrain ;;
probe) if retry_probe probe "${1:?node}"; then echo ok; else echo fail; exit 1; fi ;;
revision) docker inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$APP" ;;
*) die "usage: $0 status|preflight <node>|require-serving-peer|wait-ready|edge-drained|replacement-drain|caddy-replace|caddy-recreate|caddy-conns-wait|archive-app|stage-assets <image>|stage-running-assets|rollback|soft-drain|soft-undrain|ai-drain-supported|edge-on <node>|edge-off <node> [--wait]|swap <from> <to>|soft-swap <from> <to>|steal-wait [second-of-hour]|app-wait|app-undrain|probe <node>|local-probe|revision" ;;
esac
