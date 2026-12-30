#!/bin/sh
# ===========================================================================
# ha-dns-health — the health-check daemon that drives fast DNS failover.
#
# Runs ONE PER NODE (next to that node's PowerDNS). Every CHECK_INTERVAL it
# probes EVERY node's app over the public internet and rewrites THIS node's
# apex (and www) A record set to exactly the healthy node(s), then reloads pdns. Because
# each node runs its own independent daemon + pdns, the SURVIVING node keeps
# publishing a correct (dead-node-removed) apex A set even when the other box
# — and its daemon — is gone. That is the whole point: a box dying takes out
# one app AND one NS, but the other NS has already dropped the dead A, and
# resolvers simply fail over to the reachable NS.
#
# Production: GET /_ha/ready over verified public TLS. The addressed Caddy
# serves only its own app's writable-PG/renderer probe. Require its own
# X-HA-Upstream and the ready marker. Optional direct probes support older
# configurations; current production needs no guest identity or direct WG URL.
#
# Manual drain: a file drain.<node> next to the zone removes <node> at once.
# A rollout-owned drain only removes it while a peer passes readiness.
#
# Flap damping: a node must FAIL fail_threshold consecutive probes to be
# removed, and PASS rise_threshold consecutive probes to be re-added. Prevents
# a single lost packet from yanking a node.
#
# If no check passes, publish only administratively eligible addresses. If
# every node is manually drained, keep the previously rendered zone.
#
# Env (set by docker-compose.health.yml):
#   NODES            space list of "name=ip" e.g. "s1=203.0.113.10 s2=198.51.100.20"
#   HEALTH_HOST      Host header + SNI for the probe (default example.com)
#   HEALTH_PATH      path to probe (default /_ha/ready)
#   HEALTH_EXPECT    substring the body must contain (default ready)
#   PROBE_COOKIE_FILE  file with one "lead_id=<uuid>" line for legacy credits probe
#   ZONE_FILE        rendered zone path (default /etc/powerdns/zones/example.com.zone)
#   ZONE_TMPL        template path (default /zone.tmpl)
#   CHECK_INTERVAL   seconds between sweeps (default 2)
#   PROBE_TIMEOUT    per-probe curl timeout (default 2)
#   FAIL_THRESHOLD   consecutive fails to drop a node (default 2: a single 0.7-1.3 s CPU-steal readiness blip must not withdraw a node)
#   RISE_THRESHOLD   consecutive passes to restore a node (default 2)
#   APEX_TTL         TTL on the apex A records (default 10)
#   SERVED_BY        space list "name=upstream[,upstream]" of each node's LOCAL
#                    Caddy upstream as reported in SERVED_BY_HEADER; empty
#                    disables the check (old behaviour)
#   SERVED_BY_HEADER response header carrying the upstream (default X-HA-Upstream)
#   SHED_HEADER      probe response header by which a passing edge asks to
#                    leave the A set while another node serves (default X-HA-Shed)
#   DIRECT_URLS      space list "name=http://wg-ip:port" of each node's app
#   DIRECT_SCOPE     off (default) | self | all
#   SELF_NODE        this box's node name; empty = the node whose IP is SELF_IP
#   SELF_IP          this box's public IP (compose passes NODE_PUBLIC_IP)
#   DIRECT_TIMEOUT   per-request timeout of the direct probe (default PROBE_TIMEOUT)
#
# The host ha-dns-publish.path reloads the zone and purges apex + www
# immediately after the atomic rename. The 5 s BIND polling interval remains
# available when the path unit is stopped.
# ===========================================================================
set -u

NODES="${NODES:?set NODES='s1=IP s2=IP'}"
HEALTH_HOST="${HEALTH_HOST:-example.com}"
HEALTH_PATH="${HEALTH_PATH:-/_ha/ready}"
HEALTH_EXPECT="${HEALTH_EXPECT-ready}"
SHED_HEADER="${SHED_HEADER:-X-HA-Shed}"
ZONE_FILE="${ZONE_FILE:-/etc/powerdns/zones/$HEALTH_HOST.zone}"
ZONE_TMPL="${ZONE_TMPL:-/zone.tmpl}"
CHECK_INTERVAL="${CHECK_INTERVAL:-2}"
PROBE_TIMEOUT="${PROBE_TIMEOUT:-2}"
FAIL_THRESHOLD="${FAIL_THRESHOLD:-2}"
RISE_THRESHOLD="${RISE_THRESHOLD:-2}"
APEX_TTL="${APEX_TTL:-10}"
SERVED_BY="${SERVED_BY:-}"
SERVED_BY_HEADER="${SERVED_BY_HEADER:-X-HA-Upstream}"
DIRECT_URLS="${DIRECT_URLS:-}"
DIRECT_SCOPE="${DIRECT_SCOPE:-off}"
DIRECT_TIMEOUT="${DIRECT_TIMEOUT:-$PROBE_TIMEOUT}"
SELF_IP="${SELF_IP:-}"
ZONE_DIR="$(dirname "$ZONE_FILE")"
newline='
'

log(){ printf '%s ha-dns-health: %s\n' "$(date -u +%H:%M:%S)" "$*"; }

# per-node consecutive counters + current membership, kept in /run files.
STATE_DIR="${STATE_DIR:-/run/ha-dns-health}"
mkdir -p "$STATE_DIR"

node_names(){ for kv in $NODES; do echo "${kv%%=*}"; done; }
kv_get(){ # kv_get "<name=val list>" <name> → val (empty if absent)
  for kv in $1; do [ "${kv%%=*}" = "$2" ] && { echo "${kv#*=}"; return; }; done
}
node_ip(){ kv_get "$NODES" "$1"; }
nodes="$(node_names)"

rollout_drain(){ grep -qE '^rollout [[:alnum:]-]+$' "$ZONE_DIR/drain.$1" 2>/dev/null; }
manual_drain(){ [ -f "$ZONE_DIR/drain.$1" ] && ! rollout_drain "$1"; }

SELF_NODE="${SELF_NODE:-}"
if [ -z "$SELF_NODE" ] && [ -n "$SELF_IP" ]; then
  for n in $nodes; do [ "$(node_ip "$n")" = "$SELF_IP" ] && SELF_NODE="$n"; done
fi

# Why the last probe failed (for the log); set by probe().
REASON=""

probe_cookie(){
  [ -n "${PROBE_COOKIE_FILE:-}" ] && [ -s "$PROBE_COOKIE_FILE" ] && head -1 "$PROBE_COOKIE_FILE"
  return 0
}

response_header(){ # response_header <name> <header dump>
  awk -v h="$1" '{
    sub(/\r$/, "")
    if ($0 ~ /^HTTP\//) v = ""
    i = index($0, ":")
    if (i && tolower(substr($0, 1, i - 1)) == tolower(h)) {
      v = substr($0, i + 1)
      sub(/^[ \t]+/, "", v)
      sub(/[ \t]+$/, "", v)
    }
  } END { print v }' "$2"
}

readiness_token(){
  case "$1" in ""|*[!a-z0-9_-]*) return 1 ;; esac
  [ "${#1}" -le 48 ]
}

# curl_probe <label> <URL> <header dump> <curl options...> → 0 if the complete response is ready.
curl_probe(){
  probe_label="$1"; probe_url="$2"; probe_headers="$3"; shift 3
  : > "$probe_headers"
  curl_exit=0
  probe_output="$(curl -s -w '\n%{http_code} %{time_connect} %{time_appconnect} %{time_starttransfer}' \
    -D "$probe_headers" "$@" "$probe_url" 2>/dev/null)" || curl_exit=$?
  read -r code connected tls_ready first_byte <<EOF
${probe_output##*"$newline"}
EOF
  case "$code" in [0-9][0-9][0-9]) ;; *) code=none ;; esac
  if [ "$curl_exit" != 0 ]; then
    phase=connect
    case "$connected" in ""|0|0.000000) ;; *)
      phase=response-headers
      case "$probe_url:$tls_ready" in https://*:|https://*:0|https://*:0.000000) phase=tls ;; esac
    esac
    case "$first_byte" in ""|0|0.000000) ;; *) phase=response-transfer ;; esac
    REASON="$probe_label http $code (curl_exit=$curl_exit phase=$phase)"
    return 1
  fi
  if [ "$code" != "200" ]; then
    REASON="$probe_label http $code"
    probe_readiness="$(response_header X-HA-Readiness "$probe_headers")"
    probe_detail="$(response_header X-HA-Readiness-Detail "$probe_headers")"
    if readiness_token "$probe_readiness"; then
      REASON="$REASON readiness=$probe_readiness"
      if readiness_token "$probe_detail"; then
        REASON="$REASON readinessDetail=$probe_detail"
      fi
      probe_sample_at="$(response_header X-HA-Readiness-Sample-At "$probe_headers")"
      case "$probe_sample_at" in
        [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]T[0-9][0-9]:[0-9][0-9]:[0-9][0-9].[0-9][0-9][0-9]Z)
          REASON="$REASON readinessSampleAt=$probe_sample_at" ;;
      esac
    fi
    return 1
  fi
  [ -z "${HEALTH_EXPECT:-}" ] && return 0
  printf '%s\n' "${probe_output%"$newline"*}" | grep -qF "$HEALTH_EXPECT" && return 0
  REASON="$probe_label body lacks expected marker"; return 1
}

probe(){ # probe <node> <ip> → 0 if healthy; REASON set on failure
  pnode="$1"; REASON=""
  public_probe "$pnode" "$2" || return 1
  case "$DIRECT_SCOPE" in
    all) ;;
    self) [ -n "$SELF_NODE" ] && [ "$pnode" = "$SELF_NODE" ] || return 0 ;;
    *) return 0 ;;
  esac
  direct_probe "$pnode"
}

direct_probe(){ # direct_probe <node>: DB-backed request straight to the app over WG
  url="$(kv_get "$DIRECT_URLS" "$1")"
  [ -z "$url" ] && return 0
  cookie="$(probe_cookie)"
  direct_hdr="$STATE_DIR/$1.direct.hdr"
  set -- --max-time "$DIRECT_TIMEOUT" -A "unbottled-ha-probe/1"
  [ -n "$cookie" ] && set -- "$@" -H "Cookie: $cookie"
  curl_probe "direct ${url}" "${url}${HEALTH_PATH}" "$direct_hdr" "$@"
}

public_probe(){ # public_probe <node> <ip> → 0 if 200 (+ expect, + own upstream)
  # PROBE_INSECURE=1 accepts a self-signed/internal cert for HEALTH_HOST. This is
  # for the PRE-CUTOVER phase ONLY: the peer box serves example.com with Caddy's
  # internal CA because a public LE cert can't be issued until the registrar
  # delegates. The liveness signal (app returns 200 on /robots.txt) is unchanged;
  # only cert-chain validation is skipped. Set PROBE_INSECURE=0 (default) at
  # cutover once both boxes hold real LE certs.
  insec=""; [ "${PROBE_INSECURE:-0}" = "1" ] && insec="-k"
  # DB-backed probe (2026-11-13): HEALTH_PATH=/api/en-US/credits with a fixed
  # probe lead cookie (PROBE_COOKIE_FILE, one line "lead_id=<uuid>", kept on
  # the box, not in the repo) makes the app resolve the lead and read its
  # balance from Postgres. A node whose app cannot reach its database (dead
  # WG link, wedged pool) then fails the probe and leaves the A set, instead
  # of passing on the static /robots.txt while every real page hangs.
  pn="$1"; ip="$2"; cookie="$(probe_cookie)"
  hdr="$STATE_DIR/$pn.hdr"
  set -- $insec --max-time "$PROBE_TIMEOUT" \
    -A "unbottled-ha-probe/1" --resolve "${HEALTH_HOST}:443:$ip"
  [ -n "$cookie" ] && set -- "$@" -H "Cookie: $cookie"
  probe_status=0
  curl_probe "public" "https://${HEALTH_HOST}${HEALTH_PATH}" "$hdr" "$@" || probe_status=$?
  # A complete response over the pinned TLS connection proves the edge can
  # serve staged files even when its database-backed readiness fails.
  if [ "$curl_exit" = 0 ] && [ "$code" != none ]; then
    reachable_edges="$reachable_edges $(node_ip "$pn")"
  fi
  [ "$probe_status" = 0 ] || return 1
  note_shed "$pn" "$hdr"
  # Served-by: the response must come from THIS node's local upstream, not
  # from the peer via Caddy's fallback.
  want="$(kv_get "$SERVED_BY" "$pn")"
  [ -z "$want" ] && return 0
  got="$(response_header "$SERVED_BY_HEADER" "$hdr")"
  case ",$want," in
    *",$got,"*) [ -n "$got" ] && return 0 ;;
  esac
  REASON="public served by '${got:-<no $SERVED_BY_HEADER header>}', not $pn's own app ($want)"
  return 1
}

# Shed: a passing node whose edge answers the probe with SHED_HEADER asks to
# leave the A set while another node serves (S1's steal controller sets it
# during sustained host CPU steal, ha/edge-lb/steal-shed.py). It stays in
# the set when no other node is passing, so a shed never darkens the zone.
note_shed(){ # note_shed <node> <header dump>
  sv="$(response_header "$SHED_HEADER" "$2")"
  if [ -n "$sv" ]; then
    printf '%s' "$sv" > "$STATE_DIR/$1.shed"
  elif [ -f "$STATE_DIR/$1.shed" ]; then
    rm -f "$STATE_DIR/$1.shed"
  fi
}

getc(){ { read -r counter < "$STATE_DIR/$1.$2"; } 2>/dev/null || counter=0; }
setc(){ echo "$2" > "$STATE_DIR/$1.$3"; }
member(){ [ -f "$STATE_DIR/$1.in" ]; }
join(){ : > "$STATE_DIR/$1.in"; }
leave(){ rm -f "$STATE_DIR/$1.in"; }

# Log a failing probe's reason once per change (not every sweep).
# A rollout withdraws its node before it replaces the app, so the node has to be
# down then. The first failure after the rollout drain ends is a new reason.
note_fail(){
  previous_reason="$(cat "$STATE_DIR/$1.why" 2>/dev/null)"
  if rollout_drain "$1"; then
    [ "$previous_reason" = rollout ] && return 0
    printf rollout > "$STATE_DIR/$1.why"
    log "node $1 down while its rollout replaces the app: $2"
    return 0
  fi
  [ "$previous_reason" = "$2" ] && return 0
  printf '%s' "$2" > "$STATE_DIR/$1.why"
  # A newer sample may confirm the same failure. Retain the deciding sample
  # for removals while keeping the reason-change log keyed on the reason.
  [ "${previous_reason% readinessSampleAt=*}" = "${2% readinessSampleAt=*}" ] ||
    log "node $1 probe failing: $2"
  return 0
}
note_pass(){
  [ -s "$STATE_DIR/$1.why" ] || return 0
  rm -f "$STATE_DIR/$1.why"; log "node $1 probe passing again"
}

render(){ # render the healthy A set into the zone; bump serial + rewrite only on change
  ips="$*"
  oldset="$(grep -E '^@[[:space:]]+[0-9]+[[:space:]]+IN[[:space:]]+A' "$ZONE_FILE" 2>/dev/null | awk '{print $NF}' | sort | tr '\n' ' ')"
  published_set="$oldset"
  if [ -z "$ips" ]; then
    origin_states=""
    rollout_active=0
    for n in $nodes; do
      rollout_drain "$n" && rollout_active=1
      if manual_drain "$n"; then
        origin_state=drained
      else
        ips="$ips $(node_ip "$n")"
        getc "$n" pass
        if [ "$counter" -gt 0 ]; then
          origin_state="awaiting-rise($counter/$RISE_THRESHOLD)"
        else
          getc "$n" fail
          origin_state="probe-failed($counter consecutive)"
        fi
      fi
      origin_states="$origin_states $n=$origin_state"
    done
    # An operator drained both nodes. Preserve the last published zone.
    if [ -z "$ips" ]; then
      log "no passing origin; preserving last published zone; origins:$origin_states"
      return 0
    fi
    if [ "$rollout_active" = 1 ] && [ -n "$reachable_edges" ]; then
      ips="$reachable_edges"
      log "no passing origin during rollout; keeping reachable edges for staged content; origins:$origin_states"
    else
      log "no passing origin; keeping administratively eligible addresses; origins:$origin_states"
    fi
  fi
  # canonical healthy set for change-detection (sorted, space-joined)
  newset="$(for ip in $ips; do echo "$ip"; done | sort | tr '\n' ' ')"
  # unchanged set AND template not edited since the last render → leave zone
  # (and serial) alone. Editing the template (static records) re-renders.
  oldttl="$(awk '$1=="@" && $3=="IN" && $4=="A" {print $2; exit}' "$ZONE_FILE" 2>/dev/null)"
  [ "$newset" = "$oldset" ] && [ "$oldttl" = "$APEX_TTL" ] && [ ! "$ZONE_TMPL" -nt "$ZONE_FILE" ] && return 0

  # Build the apex + www A blocks (PowerDNS BIND parser accepts "name TTL IN A ip").
  apex=""; www=""
  for ip in $newset; do
    apex="${apex}@\t${APEX_TTL}\tIN A\t${ip}\n"
    www="${www}www\t${APEX_TTL}\tIN A\t${ip}\n"
  done
  # Serial: epoch-offset seconds — strictly monotonic, fits DNS's uint32 (a
  # YYYYMMDDHHMM serial is 12 digits and OVERFLOWS uint32 → pdns rejects the
  # SOA). ~133 years of headroom. (Cosmetic anyway: no AXFR secondaries; pdns
  # reloads on mtime via bind-check-interval.)
  serial="$(( $(date -u +%s) - 1700000000 ))"
  # Same mount: the path unit sees a complete zone in a single rename.
  tmp="$(mktemp "$ZONE_DIR/.unbottled-zone.XXXXXX")"
  sed -e "s/@@SERIAL@@/${serial}/" "$ZONE_TMPL" \
    | awk -v apex="$apex" -v www="$www" '/^;;APEX_A_RECORDS;;$/ { printf apex; next } /^;;WWW_A_RECORDS;;$/ { printf www; next } { print }' > "$tmp"
  chmod 644 "$tmp"              # mktemp is 0600; pdns (setuid=pdns) must read it
  if ! mv "$tmp" "$ZONE_FILE"; then
    rm -f "$tmp"
    return 1
  fi
  published_set="$newset"
  log "apex A changed: [${oldset}] -> [${newset}] — zone rewritten (serial ${serial}); ha-dns-publish reloads the zone and purges cached address answers"
}

sweep(){ # one probe round over all nodes + render
  healthy=""
  reachable_edges=""
  for node_pair in $NODES; do
    n="${node_pair%%=*}"; ip="${node_pair#*=}"
    # Manual drain: `touch /srv/ha-edge/zones/drain.<node>` on a box makes
    # that box's daemon treat <node> as failed (e.g. while the two boxes run
    # different builds). Do it on BOTH boxes; rm the files to undrain.
    if manual_drain "$n"; then
      setc "$n" "$FAIL_THRESHOLD" fail; setc "$n" 0 pass
      : > "$STATE_DIR/$n.drained"
      if member "$n"; then leave "$n"; log "node $n ($ip) DRAINED (manual drain file)"; fi
    elif probe "$n" "$ip"; then
      note_pass "$n"
      getc "$n" pass
      passes="$((counter + 1))"
      setc "$n" "$passes" pass; setc "$n" 0 fail
      member "$n" && continue
      # On a manual deploy swap (this node was manually drained, every other
      # node is now manually drained), restore on the first passing probe so
      # the zone switches cleanly without a false "no passing origin" fallback.
      other_undrained=0
      for o in $nodes; do
        [ "$o" = "$n" ] || manual_drain "$o" || other_undrained=1
      done
      if [ "$passes" -ge "$RISE_THRESHOLD" ] || { [ -f "$STATE_DIR/$n.drained" ] && [ "$other_undrained" = 0 ]; }; then
        rm -f "$STATE_DIR/$n.drained"
        join "$n"; log "node $n ($ip) RESTORED to rotation"
      fi
    else
      note_fail "$n" "$REASON"
      rm -f "$STATE_DIR/$n.drained"
      getc "$n" fail
      failures="$((counter + 1))"
      setc "$n" "$failures" fail; setc "$n" 0 pass
      if member "$n" && [ "$failures" -ge "$FAIL_THRESHOLD" ]; then
        # The last origin that is not manually drained leaves the passing set
        # but render() keeps its address (administratively eligible), so the
        # zone does not change and "removed" would be false. Prod 2026-12-15
        # 12:00: S2 drained for a deploy, S1 under 58-87% CPU steal failed
        # probes, and 12 "removed from rotation" error rows described a zone
        # that never changed. The "no passing origin" line from render() still
        # records that nothing passed.
        leave "$n"
        others_open=0
        for o in $nodes; do
          [ "$o" = "$n" ] || manual_drain "$o" || others_open=1
        done
        if [ "$others_open" = 0 ] && [ "$failures" -eq "$FAIL_THRESHOLD" ]; then
          log "node $n ($ip) failed $failures probes; every other node is drained, so the zone keeps its address"
        fi
      fi
    fi
  done
  # A rollout drain prefers an eligible peer even if it is CPU-shed.
  # When there is no such peer, a passing drained origin can take traffic.
  undrained=0
  for n in $nodes; do
    member "$n" && ! rollout_drain "$n" && undrained=1
  done
  # Apply shedding within the set of members eligible after rollout preference.
  eligible(){ member "$1" && { [ "$undrained" = 0 ] || ! rollout_drain "$1"; }; }
  serving=0
  for n in $nodes; do
    eligible "$n" && [ ! -f "$STATE_DIR/$n.shed" ] && serving=1
  done
  for node_pair in $NODES; do
    n="${node_pair%%=*}"; ip="${node_pair#*=}"
    eligible "$n" || continue
    [ ! -f "$STATE_DIR/$n.shed" ] || [ "$serving" != 1 ] || continue
    healthy="$healthy $ip"
  done
  render $healthy || return 1
  # A shed transition describes the rendered address set after a successful write.
  for node_pair in $NODES; do
    n="${node_pair%%=*}"; ip="${node_pair#*=}"
    eligible "$n" || { rm -f "$STATE_DIR/$n.shedding"; continue; }
    if [ -f "$STATE_DIR/$n.shed" ] && [ "$serving" = 1 ]; then
      case " $oldset" in *" $ip "*) ;; *) continue ;; esac
      case " $published_set" in *" $ip "*) continue ;; esac
      : > "$STATE_DIR/$n.shedding"
      log "node $n ($ip) SHED from rotation at its edge's request ($(cat "$STATE_DIR/$n.shed")); rendered zone excludes it"
      continue
    fi
    if [ -f "$STATE_DIR/$n.shedding" ]; then
      case " $published_set" in *" $ip "*) ;; *) continue ;; esac
      rm -f "$STATE_DIR/$n.shedding"
      if [ -f "$STATE_DIR/$n.shed" ]; then
        log "node $n ($ip) kept in rotation despite its shed request: no other node is serving"
      else
        log "node $n ($ip) shed ended; back in rotation"
      fi
    fi
  done
  # Leaving the probe's passing set does not always remove a published
  # address. With both probes failing the fallback can keep both addresses.
  # Report a removal when the zone first drops a failed, undrained origin.
  for node_pair in $NODES; do
    n="${node_pair%%=*}"; ip="${node_pair#*=}"
    member "$n" && continue
    ! manual_drain "$n" && [ -s "$STATE_DIR/$n.why" ] || continue
    case " $oldset" in *" $ip "*) ;; *) continue ;; esac
    case " $published_set" in *" $ip "*) continue ;; esac
    getc "$n" fail
    log "node $n ($ip) REMOVED from rotation (failed $counter probes); last probe: $(cat "$STATE_DIR/$n.why")"
  done
}

# Tests source the script with HA_DNS_HEALTH_LIB=1 to drive sweep() by hand.
[ "${HA_DNS_HEALTH_LIB:-0}" = "1" ] && return 0 2>/dev/null

# Start optimistic: everyone in rotation.
for n in $nodes; do join "$n"; done

log "starting — nodes=[$NODES] host=$HEALTH_HOST path=$HEALTH_PATH interval=${CHECK_INTERVAL}s fail=${FAIL_THRESHOLD} rise=${RISE_THRESHOLD} apex-ttl=${APEX_TTL} self=${SELF_NODE:-?} served-by=[${SERVED_BY}] direct=${DIRECT_SCOPE}:[${DIRECT_URLS}]"
[ -n "$SERVED_BY" ] || log "WARN SERVED_BY empty: a node whose app is dead but whose Caddy falls back to the peer still passes"
[ "$DIRECT_SCOPE" = "off" ] || [ -n "$SELF_NODE" ] || [ "$DIRECT_SCOPE" = "all" ] || log "WARN self node unknown (set SELF_NODE or SELF_IP): direct app probe disabled"
# PID 1 of its container: without a handler the kernel ignores SIGTERM, so
# `docker restart` waited 10 s and killed it with exit 137, which the host
# watcher reported as a failed container (prod 2026-12-15 13:25). Exit 0 at once.
trap 'log "stopping on signal"; exit 0' TERM INT
while :; do
  sweep
  sleep "$CHECK_INTERVAL" &
  wait $!
done
