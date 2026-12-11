#!/usr/bin/env python3
"""Report user-facing edge 5xx answers to the app's error log.

A 503 written by Caddy itself (drained peer, replay to a closed origin,
admission refusal) never reaches an application process, so before this
report it showed up nowhere but in `docker logs` of the edge. Each run reads
the edge's failure log since the previous run, groups the user requests by
edge, phase and cause, and posts one error per group to this box's app
(`client-log`, occurrences = request count). Probes and the peer's scheduled
admission checks are left out.

Runs on the host as root from ha-edge-503-report.timer (every minute).
Stdlib only. Never prints request data: the failure log already drops
headers, URIs and user ids.

Config: /etc/ha-failover/ha.env (HA_NODE, HA_SELF_WG), overridable via env:
  HA_CADDY_CONTAINER   edge container (s1: caddy-caddy-1, s2: caddy)
  HA_APP_LOCAL_URL     this box's app (s1: http://127.0.0.1:3000,
                       s2: http://$HA_SELF_WG:3100)
  HA_CADDY_DRAIN_DIR   Caddy drain flags (as scripts/ha-node-drain.sh)
  HA_ZONE_DIR          DNS drain files (default /srv/ha-edge/zones)
  HA_EDGE_REPORT_STATE state file (default /var/lib/ha-edge-503-report/state.json)
  HA_EDGE_LOG_ARCHIVE  directory for the persisted failure log (default
                       /var/log/ha-edge; one JSON-lines file per UTC day,
                       kept ARCHIVE_DAYS days). `docker logs` of the edge is
                       lost whenever its container is recreated, so every
                       failure-log line read here is also appended to disk.

Usage: edge-503-report.py [--dry-run]   (--dry-run prints the reports only)
"""
import datetime
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from collections import Counter
from pathlib import Path

MESSAGE = "Edge answered 503 to user requests"
FAILURE_LOGGER = "http.log.access.unbottled_failures"
# Readiness probes (DNS health, canaries, monitors) and the peer's scheduled
# admission checks are not user requests. `drained-peer-admission` is this
# drained edge refusing a request the peer edge relayed: the user's answer is
# the peer's, which replays a GET to its own origin (`edge_replay_closed`) and
# logs any 5xx it still returns in its own failure log. Counting the refusal
# here too reported a served request as a user 503 (2026-12-11 14:04, s2
# drained for the r1211f swap; s1 logged no failure for it).
NOT_USER_PHASES = {"readiness", "drained-peer-admission"}
NOT_USER_SURFACES = {"ha-admission-health"}
# 503s the app's own proxy chose and already counts as an operational outcome:
# the anonymous-render cap answers a burst with its auto-retrying page
# (`[Proxy] Anonymous page render over the network or node cap answered with
# retry`). Both edges log the marker header, also when they only relayed the
# page from the peer. Reporting them again made one shed burst (2026-12-11
# 09:37-09:52, 329 counted sheds) look like a 304-request edge outage.
APP_COUNTED_READINESS = {"v1-anonymous-render-capacity"}
MAX_PENDING = 200
FIRST_RUN_LOOKBACK = datetime.timedelta(minutes=2)
SAMPLE_IDS = 5
ARCHIVE_DAYS = 30
ARCHIVE_PREFIX = "edge-failures-"


def load_env() -> dict[str, str]:
    env: dict[str, str] = {}
    path = Path(os.environ.get("HA_NODE_ENV", "/etc/ha-failover/ha.env"))
    if path.is_file():
        for line in path.read_text().splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                env[key.strip()] = value.strip().strip('"').strip("'")
    env.update({k: v for k, v in os.environ.items() if k.startswith("HA_")})
    return env


def settings(env: dict[str, str]) -> dict[str, str]:
    node = env.get("HA_NODE", "")
    if node not in ("s1", "s2"):
        sys.exit("HA_NODE must be s1 or s2")
    s1 = node == "s1"
    return {
        "node": node,
        "caddy": env.get("HA_CADDY_CONTAINER") or ("caddy-caddy-1" if s1 else "caddy"),
        "app_url": env.get("HA_APP_LOCAL_URL")
        or ("http://127.0.0.1:3000" if s1 else f"http://{env.get('HA_SELF_WG', '127.0.0.1')}:3100"),
        "drain_dir": env.get("HA_CADDY_DRAIN_DIR")
        or ("/srv/caddy-primary/ha-drain" if s1 else "/srv/caddy-secondary/ha-drain"),
        "zone_dir": env.get("HA_ZONE_DIR", "/srv/ha-edge/zones"),
        "state": env.get("HA_EDGE_REPORT_STATE", "/var/lib/ha-edge-503-report/state.json"),
        "archive": env.get("HA_EDGE_LOG_ARCHIVE", "/var/log/ha-edge"),
    }


def iso(ts: float) -> str:
    return datetime.datetime.fromtimestamp(ts, datetime.UTC).strftime("%Y-%m-%dT%H:%M:%S.%fZ")


def drain_state(cfg: dict[str, str]) -> str:
    """Which nodes are drained right now (DNS files on this box + own Caddy flag)."""
    drained = set()
    zone = Path(cfg["zone_dir"])
    for node in ("s1", "s2"):
        if (zone / f"drain.{node}").exists():
            drained.add(node)
    if (Path(cfg["drain_dir"]) / cfg["node"]).exists():
        drained.add(cfg["node"])
    return ",".join(sorted(drained)) or "none"


def is_user_failure(event: dict) -> bool:
    return (
        event.get("logger") == FAILURE_LOGGER
        and event.get("status") in (502, 503, 504)
        and event.get("surface") not in NOT_USER_SURFACES
        and event.get("edge_phase") not in NOT_USER_PHASES
    )


def is_app_counted(event: dict) -> bool:
    return event.get("upstream_readiness") in APP_COUNTED_READINESS


def text(value: object) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    return "" if value is None else str(value)


def group_key(event: dict) -> tuple[str, ...]:
    return (
        text(event.get("edge")),
        text(event.get("edge_phase")),
        text(event.get("status")),
        text(event.get("upstream_readiness")),
        text(event.get("edge_first_failure_status")),
        text(event.get("edge_replayed")),
        text(event.get("edge_replay_closed")),
        text(event.get("edge_error_status")),
        # This edge's own proxy error class, else the inner hop's (origin or
        # peer relay listener) from its X-HA-Error-Class answer.
        text(event.get("edge_error_class") or event.get("upstream_error_class")),
        text(event.get("surface")),
        text(event.get("automation")),
    )


KEY_NAMES = (
    "edge", "edgePhase", "status", "upstreamReadiness", "edgeFirstFailureStatus",
    "edgeReplayed", "edgeReplayClosed", "edgeErrorStatus", "edgeErrorClass", "surface",
    "automation",
)


def archive(cfg: dict[str, str], lines: list[tuple[float, str]]) -> None:
    """Append failure-log lines to per-day files and drop files past ARCHIVE_DAYS."""
    directory = Path(cfg["archive"])
    directory.mkdir(parents=True, exist_ok=True)
    os.chmod(directory, 0o750)
    by_day: dict[str, list[str]] = {}
    for ts, line in lines:
        day = datetime.datetime.fromtimestamp(ts, datetime.UTC).strftime("%Y-%m-%d")
        by_day.setdefault(day, []).append(line)
    for day, day_lines in by_day.items():
        path = directory / f"{ARCHIVE_PREFIX}{day}.jsonl"
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o640)
        with os.fdopen(fd, "a") as handle:
            handle.write("\n".join(day_lines) + "\n")
    cutoff = (datetime.datetime.now(datetime.UTC) - datetime.timedelta(days=ARCHIVE_DAYS)).strftime("%Y-%m-%d")
    for path in directory.glob(f"{ARCHIVE_PREFIX}*.jsonl"):
        if path.stem[len(ARCHIVE_PREFIX):] < cutoff:
            path.unlink()


def collect(
    cfg: dict[str, str], since: str
) -> tuple[list[dict], float | None, list[tuple[float, str]], int]:
    """Group the user-facing failures logged since `since`.

    Also returns every failure-log line read (with its timestamp) for archive()
    and the number of app-counted sheds left out of the reports.
    """
    result = subprocess.run(
        ["docker", "logs", "--since", since, cfg["caddy"]],
        capture_output=True, text=True, timeout=120,
    )
    if result.returncode != 0:
        sys.exit(f"docker logs {cfg['caddy']} failed: {result.stderr.strip()[:300]}")
    counts: Counter[tuple[str, ...]] = Counter()
    first: dict[tuple[str, ...], float] = {}
    last: dict[tuple[str, ...], float] = {}
    samples: dict[tuple[str, ...], list[str]] = {}
    newest: float | None = None
    failure_lines: list[tuple[float, str]] = []
    app_counted = 0
    for line in (result.stdout + "\n" + result.stderr).splitlines():
        start = line.find("{")
        if start < 0:
            continue
        try:
            event = json.loads(line[start:])
        except ValueError:
            continue
        ts = event.get("ts")
        if not isinstance(ts, (int, float)):
            continue
        newest = ts if newest is None else max(newest, ts)
        if event.get("logger") == FAILURE_LOGGER:
            failure_lines.append((ts, line[start:]))
        if not is_user_failure(event):
            continue
        if is_app_counted(event):
            app_counted += 1
            continue
        key = group_key(event)
        counts[key] += 1
        first[key] = min(first.get(key, ts), ts)
        last[key] = max(last.get(key, ts), ts)
        rid = event.get("edge_request_id")
        if isinstance(rid, str) and len(samples.setdefault(key, [])) < SAMPLE_IDS:
            samples[key].append(rid)
    drain = drain_state(cfg)
    reports = []
    for key, count in counts.items():
        record: dict[str, object] = {k: v for k, v in zip(KEY_NAMES, key) if v}
        record.update({
            "reportedBy": cfg["node"],
            "drainAtReport": drain,
            "occurrences": count,
            "edgeWindowStartedAt": iso(first[key]),
            "edgeWindowEndedAt": iso(last[key]),
            "edgeRequestIds": ",".join(samples.get(key, [])),
        })
        reports.append({"level": "error", "message": MESSAGE, "metadata": [record]})
    return reports, newest, failure_lines, app_counted


USER_AGENT = "unbottled-ha-edge-report/1"
# A public page that hands out the guest lead cookie the API requires.
LEAD_PAGE = "/en-US/story"


def lead_cookie(cfg: dict[str, str]) -> str | None:
    """One guest identity for this reporter, kept in the state file.

    Only the lead cookie is kept: without a CSRF cookie the API skips the
    double-submit check, as for any non-browser client.
    """
    request = urllib.request.Request(
        cfg["app_url"].rstrip("/") + LEAD_PAGE,
        headers={"User-Agent": USER_AGENT, "Accept": "text/html"},
    )
    try:
        # Local app address, not a third-party API.
        with urllib.request.urlopen(request, timeout=60) as response:  # noqa: S310
            cookies = response.headers.get_all("Set-Cookie") or []
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        print(f"lead cookie request failed: {error}", file=sys.stderr)
        return None
    for cookie in cookies:
        pair = cookie.split(";", 1)[0].strip()
        if pair.startswith("lead_id") and "=" in pair:
            return pair
    print("lead cookie request returned no lead cookie", file=sys.stderr)
    return None


def post(cfg: dict[str, str], report: dict, cookie: str) -> int:
    """HTTP status of the report POST (0 when the app was unreachable)."""
    url = cfg["app_url"].rstrip("/") + "/api/en-GLOBAL/vibe/logger/error-monitor/client-log"
    request = urllib.request.Request(
        url,
        data=json.dumps(report).encode(),
        headers={"Content-Type": "application/json", "User-Agent": USER_AGENT, "Cookie": cookie},
        method="POST",
    )
    try:
        # Local app address, not a third-party API.
        with urllib.request.urlopen(request, timeout=10) as response:  # noqa: S310
            return response.status
    except urllib.error.HTTPError as error:
        print(f"post failed: HTTP {error.code}", file=sys.stderr)
        return error.code
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        print(f"post failed: {error}", file=sys.stderr)
        return 0


def main() -> None:
    dry_run = "--dry-run" in sys.argv[1:]
    cfg = settings(load_env())
    state_path = Path(cfg["state"])
    state: dict = {}
    if state_path.is_file():
        try:
            state = json.loads(state_path.read_text())
        except ValueError:
            state = {}
    now = datetime.datetime.now(datetime.UTC)
    since = state.get("since") or (now - FIRST_RUN_LOOKBACK).strftime("%Y-%m-%dT%H:%M:%S.%fZ")
    reports, newest, failure_lines, app_counted = collect(cfg, since)
    pending = state.get("pending", []) + reports
    if dry_run:
        print(json.dumps(pending, indent=2))
        print(f"{len(failure_lines)} failure-log line(s) would be archived to {cfg['archive']}", file=sys.stderr)
        print(f"{app_counted} app-counted shed 503(s) left out", file=sys.stderr)
        return
    if failure_lines:
        archive(cfg, failure_lines)
    cookie = state.get("cookie") or (lead_cookie(cfg) if pending else None)
    left = []
    for report in pending:
        status = post(cfg, report, cookie) if cookie else 0
        if status == 401:
            cookie = None  # identity expired or unknown: fetch a new one next run
        if not 200 <= status < 300:
            left.append(report)
    if len(left) > MAX_PENDING:
        print(f"dropping {len(left) - MAX_PENDING} oldest unsent edge reports", file=sys.stderr)
        left = left[-MAX_PENDING:]
    # `docker logs --since` is inclusive: move just past the newest line read.
    next_since = iso(newest + 0.000001) if newest is not None else since
    state_path.parent.mkdir(parents=True, exist_ok=True)
    tmp = state_path.with_suffix(".tmp")
    tmp.write_text(json.dumps({"since": next_since, "pending": left, "cookie": cookie}))
    os.chmod(tmp, 0o600)
    tmp.replace(state_path)
    sent = len(pending) - len(left)
    if sent or left or app_counted:
        print(
            f"edge 503 report: {sent} group(s) sent, {len(left)} pending, "
            f"{app_counted} anonymous-render shed(s) counted by the app"
        )


if __name__ == "__main__":
    main()
