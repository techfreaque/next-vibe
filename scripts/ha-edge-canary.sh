#!/bin/bash
# Read-only. Run on the node before releasing its drain. The public apex can
# serve the peer while drained; the local origin listener cannot.
set -euo pipefail
if [[ ${1:-} == --wait ]]; then
  for ((i=0; i<10; i++)); do
    if bash "$0"; then exit 0; fi
    sleep 2
  done
  echo "Edge canary still failing after 10 attempts" >&2
  exit 1
fi
. "${HA_NODE_ENV:-/etc/ha-failover/ha.env}"
case "${HA_NODE:?}" in
  s1) app="${HA_APP_CONTAINER:-next-vibe-app}"; caddy="${HA_CADDY_CONTAINER:-caddy-caddy-1}"; drain="${HA_CADDY_DRAIN_DIR:-/srv/caddy-primary/ha-drain}/s1" ;;
  s2) app="${HA_APP_CONTAINER:-next-vibe-app-ha}"; caddy="${HA_CADDY_CONTAINER:-caddy}"; drain="${HA_CADDY_DRAIN_DIR:-/srv/caddy-secondary/ha-drain}/s2" ;;
  *) exit 1 ;;
esac
name="${HA_DOMAIN:-example.com}"
expected="$app:3000"
edge_pid=$(docker inspect -f '{{.State.Pid}}' "$caddy")
edge=(nsenter -t "$edge_pid" -n)
http=(curl --noproxy '*' -fsS --connect-timeout 2 --max-time 4)
if [[ ${1:-} == --websocket-config ]]; then
  # The admin payload can contain relay credentials. Emit only the check result.
  "${edge[@]}" "${http[@]}" http://127.0.0.1:2019/config/ 2>/dev/null |
    python3 -c '
import json, sys

def websocket_config_ready(config):
    name = "unbottled_websocket"
    log = config.get("logging", {}).get("logs", {}).get(name, {})
    encoder = log.get("encoder", {})
    fields = encoder.get("fields", {})
    if (log.get("level", "INFO") != "INFO"
        or log.get("include") != ["http.log.access." + name]
        or encoder.get("format") != "filter"
        or encoder.get("wrap", {}).get("format") != "json"
        or any(fields.get(key, {}).get("filter") != "delete"
               for key in ("request", "resp_headers", "user_id", "upstream"))):
        return False
    pattern = "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$"
    matcher = {"path": ["/ws"], "vars_regexp": {
        "{http.request.uri.query.requestId}": {"name": "browser_ws_trace", "pattern": pattern},
    }}
    for server in config.get("apps", {}).get("http", {}).get("servers", {}).values():
        if not any(addr.rsplit(":", 1)[-1] == "443" for addr in server.get("listen", [])):
            continue
        if server.get("logs", {}).get("logger_names", {}).get(sys.argv[1]) != ["unbottled_failures"]:
            continue
        for site in server.get("routes", []):
            if site.get("match") != [{"host": [sys.argv[1]]}]:
                continue
            for subroute in site.get("handle", []):
                handlers = [handler for route in subroute.get("routes", [])
                            if route.get("match") == [matcher]
                            for handler in route.get("handle", [])]
                if ({"handler": "vars", "access_logger_names": [name]} in handlers
                    and {"handler": "log_append", "key": "ws_request_id",
                         "value": "{http.regexp.browser_ws_trace.0}"} in handlers):
                    return True
    return False

try:
    config = json.load(sys.stdin)
except ValueError:
    sys.exit("WebSocket config check failed: Caddy admin readback unavailable")
if not websocket_config_ready(config):
    sys.exit("WebSocket config check failed: activate the redacted WebSocket logger on the public apex")
' "$name"
  # Browsers open a WebSocket as a stream on their existing HTTP/2 connection
  # (RFC 8441) when the edge advertises SETTINGS_ENABLE_CONNECT_PROTOCOL. A
  # stalled HTTP/2 connection then holds every reconnect (no new TCP connect,
  # no access-log entry), and Firefox behind a proxy can drop Origin and
  # Cookie. Both edges must answer WebSocket upgrades over HTTP/1.1 only
  # (ha/edge-lb/docker-compose.s2-caddy-ws.yml). Read the advertised setting
  # from the public listener with a bare HTTP/2 handshake.
  python3 - "$name" "${HA_SELF_PUBLIC:?}" <<'PY' || exit 1
import socket, ssl, struct, sys

name, address = sys.argv[1], sys.argv[2]
FRAME_SETTINGS = 4
SETTINGS_ENABLE_CONNECT_PROTOCOL = 8

def read_exact(conn, size):
    data = b""
    while len(data) < size:
        chunk = conn.recv(size - len(data))
        if not chunk:
            sys.exit("WebSocket config check failed: the edge closed before sending HTTP/2 settings")
        data += chunk
    return data

context = ssl.create_default_context()
context.set_alpn_protocols(["h2"])
with socket.create_connection((address, 443), timeout=5) as raw:
    with context.wrap_socket(raw, server_hostname=name) as conn:
        if conn.selected_alpn_protocol() != "h2":
            sys.exit("WebSocket config check failed: the edge did not negotiate HTTP/2")
        # Client preface followed by an empty SETTINGS frame.
        conn.sendall(b"PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n" + b"\x00\x00\x00\x04\x00\x00\x00\x00\x00")
        for _ in range(8):
            header = read_exact(conn, 9)
            length = int.from_bytes(header[:3], "big")
            frame_type, flags = header[3], header[4]
            payload = read_exact(conn, length)
            if frame_type != FRAME_SETTINGS or flags & 1:
                continue
            for offset in range(0, length - length % 6, 6):
                identifier, value = struct.unpack(">HI", payload[offset:offset + 6])
                if identifier == SETTINGS_ENABLE_CONNECT_PROTOCOL and value == 1:
                    sys.exit(
                        "WebSocket config check failed: the edge advertises HTTP/2 extended CONNECT. "
                        "Recreate caddy with ha/edge-lb/docker-compose.s2-caddy-ws.yml (GODEBUG=http2xconnect=0)"
                    )
            break
        else:
            sys.exit("WebSocket config check failed: no HTTP/2 settings received")
PY
  echo "$HA_NODE WebSocket upgrades are HTTP/1.1 only"
  echo "$HA_NODE redacted WebSocket access config is active"
  exit 0
fi

app_pid=$(docker inspect -f '{{.State.Pid}}' "$app")
origin=(nsenter -t "$app_pid" -n)
# An unavailable admin API must fail the check. The active config can contain
# credentials. Only the listener classification leaves the parser.
mode=$("${edge[@]}" "${http[@]}" http://127.0.0.1:2019/config/apps/http/servers/ |
  python3 -c 'import json,sys
servers=json.load(sys.stdin)
def listens(server, port):
    return any(address.rsplit(":", 1)[-1] == port for address in server["listen"])
origins = [s for s in servers.values() if listens(s, "19381")]
if not any(listens(s, "443") for s in servers.values()):
    sys.exit("Missing HTTPS listener")
if sys.argv[1] == "--rollout-config":
    active = json.dumps(servers)
    if not all(token in active for token in ("asset_root", "pre-dispatch")) or not any(
        phase in active for phase in ("deploy-drain", "drain-peer")
    ):
        sys.exit("Deploy blocked: activate release-aware edge routing first")
    sys.exit(0)
if any(json.dumps("/_ha/admit") in json.dumps(s) for s in origins):
    print("v1")
else:
    print("gated" if origins else "legacy")' "${1:-}")
if [[ ${1:-} == --rollout-config ]]; then
  echo "$HA_NODE release-aware edge routing is active"
  exit 0
fi

# Keep headers and body together from one request. A redirect, peer response
# or diagnostic HTML must never satisfy an own-origin canary.
check() {
  local kind=$1 upstream=$2 response headers body status
  shift 2
  response=$("$@" -D - -w '\n%{http_code}') || return 1
  status=${response##*$'\n'}
  [[ $status == 200 && $response == *$'\r\n\r\n'* ]] || return 1
  headers=${response%%$'\r\n\r\n'*}
  body=${response#*$'\r\n\r\n'}
  body=${body%$'\n'200}
  if [[ -n $upstream ]]; then
    grep -Fxiq "x-ha-upstream: $upstream" <<< "$(tr -d '\r' <<< "$headers")" || return 1
    # The warm app can use the same logical upstream during a primary handoff.
    if [[ $mode == v1 ]] || grep -iq '^x-ha-app-instance:' <<< "$headers"; then
      grep -Fxiq "x-ha-app-instance: $upstream" <<< "$(tr -d '\r' <<< "$headers")" || return 1
    fi
  fi
  case "$kind" in
    robots) grep -iq '^user-agent:' <<< "$body" ;;
    versioned)
      grep -Fxiq 'x-ha-readiness: v1-ready' <<< "$(tr -d '\r' <<< "$headers")" &&
        [[ $body == $'ready\n' ]] ;;
    ready) [[ $body == $'ready\n' ]] ;;
  esac
}

public=("${http[@]}" --resolve "$name:443:${HA_SELF_PUBLIC:?}")
if [[ ${1:-} == --activation || $mode == v1 ]]; then
  for port in 3099 3000; do
    check versioned "" "${origin[@]}" "${http[@]}" "http://127.0.0.1:$port/_ha/ready" ||
      { echo "Activation blocked: $app:$port lacks healthy v1 readiness" >&2; exit 1; }
  done
fi
check robots "" "${origin[@]}" "${http[@]}" http://127.0.0.1:3000/robots.txt ||
  { echo "$HA_NODE app renderer failed" >&2; exit 1; }
if [[ $mode != legacy ]]; then
  check ready "$expected" "${public[@]}" "https://$name/_ha/ready" ||
    { echo "$HA_NODE pinned readiness failed" >&2; exit 1; }
  check robots "$expected" "${edge[@]}" "${http[@]}" -H "X-HA-Host: $name" \
    http://127.0.0.1:19381/robots.txt ||
    { echo "$HA_NODE local edge rejected $expected" >&2; exit 1; }
fi
public_upstream=$expected
if [[ -f $drain ]]; then public_upstream=""; fi
check robots "$public_upstream" "${public[@]}" "https://$name/robots.txt" ||
  { echo "$HA_NODE pinned HTTPS canary failed" >&2; exit 1; }
echo "$HA_NODE $mode edge canary passed"
