#!/usr/bin/env python3
"""Archive failure lines per UTC day and enqueue container and edge drift incidents."""
from collections import Counter
from contextlib import closing, ExitStack
import datetime
import fcntl
import gzip
import hashlib
import importlib.util
import ipaddress
import json
import os
from pathlib import Path
import re
import socket
import sqlite3
import ssl
import subprocess
import sys
import time
from urllib.parse import urlsplit

spec = importlib.util.spec_from_file_location(
    "edge_report", Path(__file__).with_name("edge-503-report.py")
)
reporter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(reporter)
LEVEL = re.compile(r"\b(?:ERROR|WARN(?:ING)?|FATAL|PANIC)\b", re.I)
ANSI = re.compile(r"\x1b\[[0-9;]*m")
LOG_TIMESTAMP = re.compile(r"^\d{4}-\d\d-\d\dT")
REMOVAL_ERROR = re.compile(
    r"\b(?:is being removed|marked for removal|removal .* is already in progress"
    r"|container .* is not running|error grabbing logs: .*no such file or directory)\b",
    re.I,
)


def command(*args):
    return subprocess.check_output(args, stderr=subprocess.DEVNULL, timeout=30)


def snapshot(name):
    fields = "{{json .State}}|{{.Id}}|{{.RestartCount}}"
    result = subprocess.run(
        ["docker", "inspect", "-f", fields, name], capture_output=True, timeout=15
    )
    if result.returncode:
        if b"No such" in result.stderr:
            return {"status": "missing"}
        raise RuntimeError(
            f"Docker inspect failed for {name}: {result.stderr.decode(errors='replace').strip()}"
        )
    state, identity, restarts = result.stdout.decode().strip().rsplit("|", 2)
    s = json.loads(state)
    snap = dict(
        status=s["Status"],
        id=identity,
        restarts=int(restarts),
        started=s["StartedAt"],
        oom=s["OOMKilled"],
        exit=s["ExitCode"],
    )
    health = s.get("Health")
    if isinstance(health, dict) and health.get("Status") == "unhealthy":
        snap["health"] = "unhealthy"
    return snap


def changed(old, new):
    if old is None:
        return new["status"] != "running" or new.get("health") == "unhealthy"
    if new == old:
        return False
    # Clearing an unhealthy healthcheck back to healthy with no restart or exit
    # is recovery, not a new outage; save_setting still resets the baseline.
    if (
        old.get("health") == "unhealthy"
        and "health" not in new
        and {k: v for k, v in old.items() if k != "health"} == new
    ):
        return False
    return True


def clean_replacement(old, new, receipt):
    return (
        old is not None
        and old.get("id") != new.get("id")
        and receipt == [old.get("id"), new.get("id")]
        and all(
            state["status"] == "running"
            and state["restarts"] == 0
            and not state["oom"]
            and state["exit"] == 0
            and state.get("health") != "unhealthy"
            for state in (old, new)
        )
    )


def container_failures(events, is_app):
    """Failed exits among Docker `die`/`oom`/`stop` events of one window.

    A `stop` event only exists when Docker was asked to stop the container
    (docker stop/restart, compose recreate). A helper that ignored SIGTERM and
    was killed after the grace period exits 137 after such a stop: that is the
    operator's restart, not a crash. A crash or a kernel kill emits `die`
    alone, and an OOM kill always counts."""
    asked_to_stop = not is_app and any(e["Action"] == "stop" for e in events)
    failures = []
    for e in events:
        if e["Action"] == "stop":
            continue
        code = e.get("Actor", {}).get("Attributes", {}).get("exitCode")
        if e["Action"] == "oom" or (code not in (None, "0") and not asked_to_stop):
            failures.append((e["Action"], code))
    return failures


def container_events(names, start, end):
    """Fetch one Docker event window for the entire monitored roster."""
    events = {name: [] for name in names}
    if not events:
        return events
    filters = ["--filter=container=" + name for name in events]
    output = command(
        "docker", "events", "--since", str(start), "--until", str(end),
        "--filter=type=container", "--filter=event=oom", "--filter=event=die",
        "--filter=event=stop", *filters, "--format", "{{json .}}",
    )
    for raw in output.splitlines():
        event = json.loads(raw)
        name = event["Actor"]["Attributes"]["name"]
        if name in events:
            events[name].append(event)
    return events


def clean_restart(old, new, failures):
    """An operator `docker restart` of a helper: same container, started again,
    every exit code 0, no OOM, no automatic restart counted, nothing unhealthy.
    A crash leaves a non-zero exit code or bumps the restart counter, so it
    still reports (prod 2026-12-15 13:25: a restart of the DNS health daemon
    exited 137 because it ignored SIGTERM, and reported as a state change)."""
    return (
        old is not None
        and not failures
        and old.get("id") == new.get("id")
        and old.get("started") != new.get("started")
        and all(
            state["status"] == "running"
            and state["restarts"] == old["restarts"]
            and not state["oom"]
            and state["exit"] == 0
            and state.get("health") != "unhealthy"
            for state in (old, new)
        )
    )


def clean_helper_replacement(old, new, events, failures):
    """An operator recreate of a helper (compose up, host install): a new
    container id under the same name, Docker was asked to stop the old one
    (`stop` event in this window), nothing exited non-zero, no OOM, no restart
    counted, nothing unhealthy. A crash or the Docker restart policy keeps the
    id, so a changed id is always an operator action. What users saw during
    the swap stays visible through the edge and relay groups (prod 2026-12-27
    18:45 to 18:58: the DNS health watcher was replaced three times by the HA
    host install and reported each as a state change)."""
    return (
        old is not None
        and not failures
        and old.get("id") != new.get("id")
        and any(e["Action"] == "stop" for e in events)
        and all(
            state["status"] == "running"
            and state["restarts"] == 0
            and not state["oom"]
            and state["exit"] == 0
            and state.get("health") != "unhealthy"
            for state in (old, new)
        )
    )


ROUTING_INSTALL_LOCK = "/run/unbottled-ha-routing.lock"


def routing_install_running(env):
    """True while install-routing.sh holds its lock on this host.

    That tool writes the routing snippets, validates and reloads under an
    exclusive lock. Between its write and its reload the disk configuration
    really differs from the running edge for a few seconds (prod 2026-12-19
    11:39:36 S1: a hand-run install wrote api-request-access.caddy, this check
    sampled before the reload 9 s later and reported zuqBzMcC3qdj3Wj6). The
    tool ends with `--check-drift` itself, and the next collection checks the
    final state, so a drift that outlives the install still reports.
    """
    try:
        fd = os.open(
            env.get("HA_ROUTING_INSTALL_LOCK", ROUTING_INSTALL_LOCK), os.O_RDONLY
        )
    except FileNotFoundError:
        return False
    try:
        fcntl.flock(fd, fcntl.LOCK_SH | fcntl.LOCK_NB)
        return False
    except BlockingIOError:
        return True
    finally:
        os.close(fd)


def drift(env, cfg):
    caddy = cfg["caddy"]
    ex = ["docker", "exec", caddy]
    live = json.loads(command(*ex, "wget", "-qO-", "http://127.0.0.1:2019/config/"))
    if cfg["node"] == "s1":
        mounts = json.loads(
            command("docker", "inspect", "-f", "{{json .Mounts}}", caddy)
        )
        target = "/etc/caddy/Caddyfile"
        source = next(m["Source"] for m in mounts if m["Destination"] == target)
        source_stat = os.stat(source)
        inode = command(*ex, "stat", "-Lc", "%d:%i", target).decode().strip()
        if inode != f"{source_stat.st_dev}:{source_stat.st_ino}":
            return "Caddyfile bind mount points at a different inode"
        if (
            hashlib.sha256(Path(source).read_bytes()).digest()
            != hashlib.sha256(command(*ex, "cat", target)).digest()
        ):
            return "Caddyfile content differs from its bind source"
    else:
        target = "/config/caddy/Caddyfile.autosave"
        if live != json.loads(command(*ex, "cat", "/config/caddy/autosave.json")):
            return "Proxy JSON on disk differs from live configuration"
        name = env.get("HA_EDGE_LABEL_CONTAINER", "next-vibe-edge")
        labels = json.loads(
            command("docker", "inspect", "-f", "{{json .Config.Labels}}", name)
        )
        opts = [
            "docker",
            "compose",
            "-p",
            labels["com.docker.compose.project"],
            "--project-directory",
            labels["com.docker.compose.project.working_dir"],
        ]
        for path in labels["com.docker.compose.project.config_files"].split(","):
            opts.extend(["-f", path])
        service = labels["com.docker.compose.service"]
        config = json.loads(command(*opts, "config", "--format", "json"))
        expected = config["services"][service].get("labels", {})
        if {
            k: v.replace("$$", "$")
            for k, v in expected.items()
            if k.startswith("caddy")
        } != {k: v for k, v in labels.items() if k.startswith("caddy")}:
            return "Compose Caddy labels differ from the running edge service"
    adapted = json.loads(
        command(*ex, "caddy", "adapt", "--adapter", "caddyfile", "--config", target)
    )
    if cfg["node"] == "s2":
        # Docker Proxy adds its admin listener after adapting. The adapter also
        # hides its input filename, which differs when reading the saved copy.
        if "admin" not in adapted and set(live.get("admin", {})) == {"listen"}:
            live.pop("admin")

        def normalize(obj):
            if isinstance(obj, dict):
                if obj.get("handler") == "file_server" and isinstance(
                    obj.get("hide"), list
                ):
                    obj["hide"] = sorted(
                        "./Caddyfile" if v == target else v for v in obj["hide"]
                    )
                for value in obj.values():
                    normalize(value)
            elif isinstance(obj, list):
                for value in obj:
                    normalize(value)

        normalize(adapted)
        normalize(live)
    return (
        ""
        if live == adapted
        else "Adapted disk configuration differs from the running edge"
    )


PG_LEVEL = re.compile(
    r"^(?:(?:\d{4}-\d\d-\d\d [^\[]+)?\[(?P<pid>\d{1,10})\]\s+"
    r"(?:sqlstate=(?P<sqlstate>[0-9A-Z]{5})\s+)?"
    r"(?:\S+@\S+ app=(?P<app>[^\r\n]*?) )?)?"
    r"(?P<severity>ERROR|WARNING|FATAL|PANIC|LOG|DETAIL|HINT|STATEMENT|CONTEXT|NOTICE|INFO|DEBUG[1-5]?):\s*(?P<message>.*)"
)
PG_STATEMENT_KIND = re.compile(
    r"^(SELECT|INSERT|UPDATE|DELETE|MERGE|WITH|EXPLAIN|COPY|ALTER|CREATE|DROP|CALL|VACUUM|ANALYZE)\b",
    re.I,
)
PG_SQLSTATE = re.compile(r"^([0-9A-Z]{5}):\s+")
PG_APPLICATIONS = frozenset(
    {
        "psql",
        "pg_dump",
        "pg_restore",
        "vibe-app",
        "vibe-app-long",
        "vibe-app-guest",
        "vibe-tasks",
        "ha-app-readiness",
        "ops-query",
    }
)
# Hand-typed read-only queries name themselves with this application. Whoever
# typed one sees its error, so a mistake in the query itself is counted here
# (--operator-queries) and is no error of the app. Everything else that such a
# query does to the server (timeout, cancel, lock, permission) still reports.
OPERATOR_QUERY_APPLICATION = "ops-query"
OPERATOR_QUERY_SOURCE = "operator-query-mistakes"
OPERATOR_QUERY_MISTAKES = {
    "42601": "syntax",
    "42703": "unknown column",
    "42P01": "unknown table",
    "42883": "unknown function or operator",
    "42704": "unknown name",
    "42702": "ambiguous column",
    "42725": "ambiguous function or operator",
    "42803": "grouping",
    "42804": "wrong type",
    "42846": "wrong type",
    "42P18": "wrong type",
    "22P02": "wrong type",
    "22007": "wrong type",
    "22023": "wrong type",
}
PG_DIAGNOSTIC_DETAILS = (
    ("canceling statement due to statement timeout", "statement-timeout"),
    ("canceling statement due to lock timeout", "lock-timeout"),
    ("canceling statement due to user request", "user-request"),
    ("canceling statement due to conflict with recovery", "recovery-conflict"),
    ("terminating connection due to administrator command", "administrator-command"),
    ("terminating connection due to idle-in-transaction timeout", "idle-in-transaction-timeout"),
    ("terminating connection due to idle-session timeout", "idle-session-timeout"),
    ("terminating connection due to transaction timeout", "transaction-timeout"),
    ("terminating connection due to conflict with recovery", "recovery-conflict"),
    ("the database system is starting up", "database-startup"),
    ("the database system is shutting down", "database-shutdown"),
    ("the database system is in recovery mode", "database-recovery"),
    ("the database system is not yet accepting connections", "database-not-ready"),
    ("the database system is not accepting connections", "database-not-accepting"),
    ("connection to client lost", "client-connection-lost"),
    ("could not send data to client:", "client-write-failed"),
    ("could not receive data from client:", "client-read-failed"),
    (
        "could not identify an ordering operator for type ",
        "ordering-operator-missing",
    ),
)
NODE_WARNING = re.compile(
    r"^\(node:\d+\) (?:\[([A-Za-z0-9_]{1,512})\] )?(\w*Warning):"
)
NODE_WARNING_CODE = re.compile(
    r"DEP\d{4}|AISDK_[A-Z0-9_]{1,48}|MODULE_TYPELESS_PACKAGE_JSON"
)
NODE_WARNING_KINDS = frozenset(
    {
        "Warning",
        "DeprecationWarning",
        "ExperimentalWarning",
        "SecurityWarning",
        "TimeoutOverflowWarning",
        "MaxListenersExceededWarning",
    }
)
PG_QUOTED_IDENTIFIER = r'"(?:[^"]|"")*"'
PG_UNDEFINED_TARGET_COLUMN = re.compile(
    rf"^column {PG_QUOTED_IDENTIFIER} of relation {PG_QUOTED_IDENTIFIER} does not exist(?:$|\s)"
)
PG_UNDEFINED_COLUMN_REFERENCE = re.compile(
    r"^column (?P<reference>.+?) does not exist(?:$|\s)"
)
PG_CAUSES = (
    # These messages interpolate the connection target without SQL identifier escaping.
    (r'^database ".*" does not exist\s*$', "database does not exist"),
    (r'^role ".*" does not exist\s*$', "role does not exist"),
    (r"^column .* does not exist", "undefined column"),
    (r"^relation .* does not exist", "undefined relation"),
    (r"^function .* does not exist", "undefined function"),
    (r"ambiguous|is not unique", "ambiguous reference"),
    (r"^invalid input syntax", "invalid input"),
    (r"^syntax error", "syntax error"),
    (r"^current transaction is aborted", "aborted transaction"),
    (r"^division by zero", "division by zero"),
    (r"^numeric field overflow", "numeric field overflow"),
    (r"^deadlock detected", "deadlock detected"),
    (
        r"^sorry, too many clients|^remaining connection slots are reserved",
        "connection slots exhausted",
    ),
    (r"^out of memory", "out of memory"),
    (r"^could not write|^no space left on device", "disk write failed"),
    (
        r"replication slot|wal receiver|could not receive data from WAL stream"
        r"|could not connect to the primary server",
        "replication error",
    ),
    (r"^canceling statement due to conflict with recovery", "recovery conflict"),
    (r"^canceling statement", "statement canceled"),
    (r"^duplicate key", "duplicate key"),
    (r"^password authentication failed", "authentication failed"),
    (
        r'^terminating background worker "parallel worker" due to administrator command(?:$|\s)',
        "parallel worker terminated",
    ),
    (r"^terminating connection", "connection terminated"),
)
CADDY_MESSAGES = {
    "aborting with incomplete response": "incomplete response",
    "failed to closed connections after delay": "delayed stream close",
    "challenge failed": "certificate challenge failed",
    "validating authorization": "certificate authorization failed",
    "could not get certificate from issuer": "certificate issuance failed",
    "looking up info for HTTP challenge": "HTTP challenge lookup",
    "tls-alpn challenge": "TLS-ALPN challenge",
    "stapling OCSP": "OCSP stapling",
    "HTTP/2 skipped because it requires TLS": "HTTP/2 listener configuration",
    "HTTP/3 skipped because it requires TLS": "HTTP/3 listener configuration",
    "setting HTTP/3 Alt-Svc header": "HTTP/3 Alt-Svc header",
}
REDIS_SEVERITY_LINE = re.compile(r"^\d+:[MCSX]\s+\d+\s+[A-Za-z]+\s+\d{4}\s+\d\d:\d\d:\d\d\.\d+\s+#\s+(.*)")
DNS_HEALTH_REMOVED = re.compile(r"ha-dns-health:\s+node\s+(s[12])\b.*\bREMOVED from rotation\b")
DNS_HEALTH_NO_ORIGIN = re.compile(r"ha-dns-health:\s+no passing origin;.*origins:\s*(.*)")
DNS_HEALTH_ORIGIN_STATE = re.compile(r"\b(s[12])=(drained|awaiting-rise|probe-failed)(?=\s|\(|$)")
DNS_HEALTH_PROBE_FAIL = re.compile(r"ha-dns-health:\s+node\s+(s[12])\s+probe failing:\s*(.*)")
READINESS_KV = re.compile(r"\b([A-Za-z][A-Za-z0-9_]*)=([^\s]+)")
READINESS_TOKEN = re.compile(r"[a-z0-9][a-z0-9_-]{0,47}")
PROBE_STARTED = re.compile(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z")
SMOKE_LINE = re.compile(r"\[ha-edge-smoke [^\]]+\]\s+rc=(\d+)\s+result=(\{.*\})")
SYSTEMD_FAILED_RESULT = re.compile(r"Failed with result '([a-z0-9_-]{1,32})'")
DOCKER_LEVEL = re.compile(r'\blevel=(error|fatal|panic)\b')
STEAL_SHED_SWITCH = re.compile(r"^steal shed (ON|OFF): ([a-z0-9-]{1,16}) (.*)vendor=([A-Za-z0-9 ._-]{1,40})$")
STEAL_SHED_LAST = re.compile(r"\(last ([0-9]{1,3})%\)")
ROLLOUT_HANDOFF_BLOCKED = re.compile(
    r"^handoff blocked: target=(s[12]) serving=(s[12]) reason=cpu-steal-shed$"
)
DOCKER_MSG = re.compile(r'\bmsg="([^"]{1,160})"')
DOCKER_API_ROUTE = re.compile(r"\bhandler for ([a-z]{3,7} /[a-z0-9/_{}:.*-]{1,80}) returned error")
# What the daemon refused, in fixed words. The raw text can carry command lines.
DOCKER_REASONS = (
    ("executable file not found in $path", "command-not-in-container"),
    ("couldn't find pid field in ps output", "top-format-without-pid"),
    ("is not running", "container-not-running"),
    ("no such container", "no-such-container"),
    ("process already finished", "process-already-finished"),
    ("permission denied", "permission-denied"),
    ("context canceled", "client-canceled"),
    ("context deadline exceeded", "deadline-exceeded"),
    ("reading from a closed fifo", "exec-never-started"),
)
DOCKER_EXEC_REF = re.compile(r"\berror running exec ([0-9a-f]{4,64}) in container:")
DOCKER_EXEC_EXIT = re.compile(rb"([0-9a-f]{64}) ([0-9]{1,3})")
STDOUT_DIAGNOSTIC_ROLES = frozenset({"redis", "minio", "dns-health", "pdns", "wg-forward"})
HA_JOURNAL_UNITS = (
    "ha-failover-watch.service",
    "ha-edge-smoke.service",
    "ha-dns-publish.service",
    "ha-host-fw.service",
    "ha-icmp-capture.service",
    "ha-path-trace-dns.service",
    "ha-edge-503-report.service",
    "ha-host-evidence.service",
    "ha-icmp-prune.service",
    "wg-quick@wg0.service",
    "docker.service",
    "ha-steal-shed.service",
)
LISTENER_ADDRESS = re.compile(r".*:(\d{1,5})")
CADDY_SERVER_NAME = re.compile(r"srv\d{1,3}")
CADDY_LOGGER_NAME = re.compile(r"[a-z][a-z0-9_-]{0,31}(?:\.[a-z0-9_-]{1,32}){0,6}")
TLS_ERROR_IDENTIFIER = re.compile(
    r"(?:^\[([A-Za-z0-9*._-]+)\]\s+(?:Renew|Obtain):|^([A-Za-z0-9*._-]+):\s+(?:renewing|obtaining)\s+certificate:|\bfor\s+identifier:\s*([A-Za-z0-9*._-]+))"
)
UUID_RE = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", re.I)
MEDIA_EXTENSIONS = (".wav", ".mp3", ".mp4", ".webm", ".ogg", ".m4a", ".pcm")
LOCALE_PREFIX = re.compile(r"^/[a-z]{2}(?:-[A-Za-z]{2,6})?(?=/|$)")
PAGE_SECTIONS = {
    "chat": "chat",
    "threads": "chat",
    "create": "studio",
    "media-studio": "studio",
    "story": "story",
    "tools": "tools",
}
AI_DIAGNOSTIC_PATH = re.compile(
    r"^/api/[a-z]{2}(?:-[A-Za-z]{2,6})?/vibe/agent/"
    r"(?:text-to-speech|image-generation|ai-stream/stream)$"
)
ACME_ISSUERS = {
    "acme-v02.api.letsencrypt.org": "letsencrypt",
    "acme-staging-v02.api.letsencrypt.org": "letsencrypt-staging",
    "acme.zerossl.com": "zerossl",
    "dv.acme-v02.api.pki.goog": "google-trust-services",
}
ACME_PHASES = {
    "acct": "account",
    "authz": "authorization",
    "cert": "certificate",
    "chall": "challenge",
    "finalize": "finalize",
    "new-acct": "new-account",
    "new-nonce": "nonce",
    "new-order": "new-order",
    "order": "order",
}
ACME_HTTP_FAILURES = (
    ("context canceled", "canceled"),
    ("deadline exceeded", "timeout"),
    ("timeout", "timeout"),
    ("no such host", "dns"),
    ("connection refused", "connection-refused"),
    ("connection reset", "connection-reset"),
    ("x509:", "server-tls"),
    ("eof", "eof"),
)
ACME_OUTCOME_MESSAGES = {
    "served key authentication": "Caddy served HTTP-01 challenge response",
    "authorization finalized": "Caddy certificate authorization finalized",
    # Says which box had an order open when a lookup had no answer.
    "trying to solve challenge": "Caddy started an HTTP-01 certificate challenge",
}
ACME_CHALLENGE_PATH = "/.well-known/acme-challenge/"
# RFC 8555: a token is base64url with at least 128 bits. Anything else on this
# path was not made by a certificate issuer.
ACME_TOKEN = re.compile(r"[A-Za-z0-9_-]{22,128}")


ACME_FAILURE_MESSAGES = (
    "challenge failed",
    "validating authorization",
    "could not get certificate from issuer",
)
# The names both boxes hold a certificate of their own for.
ACME_SITE_PREFIXES = {"apex": "", "www": "www."}


def acme_site(identifier, domain):
    if not isinstance(identifier, str) or not domain:
        return None
    name = identifier.lower()
    if name == domain:
        return "apex"
    if name == "www." + domain:
        return "www"
    if name in ("s1." + domain, "s2." + domain):
        return "origin"
    if name.endswith("." + domain):
        return "subdomain"
    return None


def acme_outcome_receipt(event):
    message = event.get("msg")
    if not isinstance(message, str) or message not in ACME_OUTCOME_MESSAGES:
        return None
    # CertMagic's HTTP-01 solver logs "challenge". Older receipts used
    # "challenge_type"; accept both without widening which successes qualify.
    challenge = event.get("challenge", event.get("challenge_type"))
    if message == "served key authentication" and challenge == "http-01":
        details = {"acmeChallenge": "http-01"}
        if type(event.get("distributed")) is bool:
            details["acmeDistributed"] = event["distributed"]
        if event.get("blind") is True:
            details["acmeBlind"] = True
        return ACME_OUTCOME_MESSAGES[message], details
    if message == "trying to solve challenge" and challenge == "http-01":
        return ACME_OUTCOME_MESSAGES[message], {"acmeChallenge": "http-01"}
    if message == "authorization finalized" and event.get("authz_status") == "valid":
        return ACME_OUTCOME_MESSAGES[message], {"acmeAuthorization": "valid"}
    return None


def acme_lookup_details(event, domain):
    """Who asked for an unknown token, as fixed words. The token and the
    address stay out."""
    details = {}
    error = event.get("error")
    if isinstance(error, str) and "no information found" in error.lower():
        details["caddyCause"] = "no-challenge-info"
    site = acme_site(event.get("identifier"), domain)
    if site:
        details["acmeSite"] = site
    uri = event.get("uri")
    if isinstance(uri, str):
        path = uri.partition("?")[0]
        if not path.startswith(ACME_CHALLENGE_PATH):
            details["acmeToken"] = "other-path"
        elif ACME_TOKEN.fullmatch(path.removeprefix(ACME_CHALLENGE_PATH)):
            details["acmeToken"] = "issuer-format"
        else:
            details["acmeToken"] = "not-issuer-format"
    agent = event.get("user_agent")
    if isinstance(agent, str):
        details["acmeCaller"] = (
            "names-itself-letsencrypt"
            if "let's encrypt validation server" in agent.lower()
            else "other"
        )
    return details


# How a request failed inside Caddy. Its error log puts the raw Go error into
# "msg" (addresses, URLs), so only these words leave the box.
CADDY_REQUEST_ERRORS = (
    ("no upstreams available", "no-upstream-available"),
    ("connection refused", "connection-refused"),
    ("connection reset by peer", "connection-reset"),
    ("broken pipe", "broken-pipe"),
    ("context canceled", "request-canceled"),
    ("client disconnected", "request-canceled"),
    ("no such host", "dns"),
    ("too many open files", "too-many-open-files"),
    ("request body too large", "request-body-too-large"),
    ("context deadline exceeded", "timeout"),
    ("timeout", "timeout"),
    ("eof", "eof"),
)
# Caddy's own messages are constant words. A dot, digit or slash could be a
# name, an address or a path.
CADDY_CONSTANT_MESSAGE = re.compile(r"[A-Za-z][A-Za-z ,;'()-]{3,90}")


def caddy_request_error(event, message):
    """The error log of one failed request (logger http.log.error.*)."""
    details = {}
    first = event.get("first_error")
    first = first if isinstance(first, dict) else {}
    page_failed = message == "error handling handler error"
    text = " ".join(
        value
        for value in (message, event.get("error"), first.get("msg"))
        if isinstance(value, str)
    ).lower()
    details["requestError"] = next(
        (label for marker, label in CADDY_REQUEST_ERRORS if marker in text), "other"
    )
    status = first.get("status", event.get("status"))
    if type(status) is int and 100 <= status < 600:
        details["httpStatus"] = str(status)
    title = (
        "could not deliver its own error page"
        if page_failed
        else "request failed without an error page"
    )
    return title, details


def acme_failure_details(event, domain, env):
    """Why the authority refused a certificate, as fixed words: which name,
    which answer it got and from which box. Token, order and address stay out."""
    problem = event.get("problem")
    problem = problem if isinstance(problem, dict) else {}
    text = " ".join(
        value
        for value in (problem.get("type"), problem.get("detail"), event.get("error"))
        if isinstance(value, str)
    )
    details = {}
    name = event.get("identifier")
    if not isinstance(name, str):
        # CertMagic's retry line names the certificate only as "[name] Renew:".
        named = re.match(r"\[([^\]\s]+)\]|([^\s:]+): ", text)
        name = (named[1] or named[2]) if named else None
    site = acme_site(name, domain)
    if site:
        details["acmeSite"] = site
        if site in ACME_SITE_PREFIXES:
            details["certificateName"] = ACME_SITE_PREFIXES[site] + domain
    kind = re.search(r"\burn:ietf:params:acme:error:([A-Za-z]{1,40})\b", text)
    if kind:
        details["acmeError"] = kind[1]
    status = re.search(r"\bHTTP ([1-5]\d\d) urn:", text)
    if status:
        details["acmeHttpStatus"] = status[1]
    if "secondary validation" in text.lower():
        details["acmeValidation"] = "secondary"
    refused = re.search(
        r"([0-9a-fA-F:.]{3,45}): Invalid response from \S+: ([1-5]\d\d)\b", text
    )
    if refused:
        # The box that gave the authority the wrong answer, often not the one
        # that ordered the certificate.
        details["acmeAnswerStatus"] = refused[2]
        details["acmeAnsweredBy"] = {
            (env or {}).get("HA_SELF_PUBLIC"): "this-node",
            (env or {}).get("HA_PEER_PUBLIC"): "peer-node",
        }.get(refused[1], "other-address")
    where = " ".join(
        value
        for value in (event.get("order"), event.get("issuer"), event.get("error"))
        if isinstance(value, str)
    )
    authority = re.search(r"\bacme-(staging-)?v02\.api\.letsencrypt\.org\b", where)
    if authority:
        details["acmeAuthority"] = "staging" if authority[1] else "production"
    for source, target in (("attempt", "acmeAttempt"), ("retrying_in", "acmeRetryInSeconds")):
        value = event.get(source)
        if type(value) in (int, float) and 0 <= value <= 2592000:
            details[target] = str(int(value))
    return details


def certificate_validity(hostname):
    """(whole days left, days it was issued for) of the certificate this box
    serves for the name, or a word when it cannot be read."""
    try:
        context = ssl.create_default_context()
        with (
            socket.create_connection(("127.0.0.1", 443), timeout=5) as raw,
            context.wrap_socket(raw, server_hostname=hostname) as tls,
        ):
            certificate = tls.getpeercert()
            starts, ends = (
                ssl.cert_time_to_seconds(certificate[key]) for key in ("notBefore", "notAfter")
            )
    except ssl.SSLCertVerificationError as error:
        # X509_V_ERR_CERT_HAS_EXPIRED
        return "expired" if error.verify_code == 10 else "unverified"
    except (KeyError, TypeError, ValueError, OSError):
        return "unknown"
    return int((ends - time.time()) // 86400), round((ends - starts) / 86400)


def certificate_days_left(hostname):
    validity = certificate_validity(hostname)
    return validity if isinstance(validity, str) else str(validity[0])


def edge_certificate_names(live, cfg):
    """Every name this box holds a certificate for. S2's Caddy also serves
    another application: its names stay out."""
    names = set()
    for server in live["apps"]["http"]["servers"].values():
        if not any(address.rsplit(":", 1)[-1] == "443" for address in server.get("listen", [])):
            continue
        for route in server.get("routes", []):
            for match in route.get("match", []):
                names.update(match.get("host", []))
    domain = cfg["domain"]
    return sorted(
        name
        for name in names
        if "*" not in name
        and (cfg["node"] == "s1" or name == domain or name.endswith("." + domain))
    )


def certificate_states(live, cfg):
    """What every name's certificate reads as. An edge without a single name
    means this check looks in the wrong place, never that all is well."""
    names = edge_certificate_names(live, cfg)
    if not names:
        raise ValueError("the edge configuration names no certificate")
    return {name: certificate_validity(name) for name in names}


def overdue_certificates(states):
    """Names whose certificate should have been renewed by now. Caddy renews
    when a third of the validity is left; two more days cover its retries. A
    failed renewal shows here even when no log line says so."""
    overdue = {}
    for name, validity in states.items():
        if isinstance(validity, str):
            overdue[name] = validity
        elif validity[0] < validity[1] / 3 - 2:
            overdue[name] = f"{validity[0]} days left"
    return overdue


def git_blob(data):
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def config_lines(text):
    """Caddyfile lines without comments, blank lines and indentation."""
    return Counter(
        line.strip()
        for line in text.splitlines()
        if line.strip() and not line.strip().startswith("#")
    )


def release_difference(env, cfg):
    """How the edge files on this box differ from the live release. A release
    replaces the app only; these files are installed by hand."""
    path = Path(env["HA_APP_DIR"]) / "scripts/ha-edge-release.json"
    if not path.is_file():
        return None
    release = json.loads(path.read_text())
    running = command(
        "docker", "inspect", "-f",
        '{{index .Config.Labels "org.opencontainers.image.revision"}}',
        env["HA_APP_CONTAINER"],
    ).decode().strip()
    if running != release["commit"]:
        # Normal while a release rolls; standing_checks reports it when it stays.
        return {"listOfAnotherRelease": release["commit"][:10]}
    caddy = cfg["caddy"]
    behind, changed_here, site = [], [], None
    for name, file in sorted(release["files"].items()):
        folder, base = name.split("/", 1)
        if folder == "lib":
            installed = Path(env.get("HA_LIB_DIR", "/usr/local/lib/unbottled-ha")) / base
            data = installed.read_bytes() if installed.is_file() else None
        else:
            read = subprocess.run(
                ["docker", "exec", caddy, "cat", "/data/ha-routing/" + base],
                capture_output=True, timeout=30,
            )
            data = read.stdout if read.returncode == 0 else None
        blob = git_blob(data) if data is not None else None
        if blob is None or blob in file["earlier"]:
            behind.append(name)
        elif blob != file["blob"]:
            changed_here.append(name)
    if cfg["node"] == "s1":
        expected = release["s1Site"]
        for marker, value in (
            ("@@HA_DOMAIN@@", cfg["domain"]),
            ("@@HA_S2_PUBLIC@@", env["HA_PEER_PUBLIC"]),
            ("@@HA_S2_WG@@", env["HA_PEER_WG"]),
        ):
            expected = expected.replace(marker, value)
        live = command("docker", "exec", caddy, "cat", "/etc/caddy/Caddyfile").decode()
        # The file also holds other sites, so every line of ours must be there.
        if config_lines(expected) - config_lines(live):
            site = "Caddyfile"
    else:
        expected = json.loads(
            subprocess.run(
                # The service runs in "/", which gives Compose no project name.
                ["docker", "compose", "-p", "edge-release-check", "-f", "-",
                 "config", "--format", "json"],
                input=release["s2Edge"].encode(),
                env={
                    **os.environ,
                    "HA_DOMAIN": cfg["domain"],
                    "HA_S1_PUBLIC": env["HA_PEER_PUBLIC"],
                    "HA_S1_WG": env["HA_PEER_WG"],
                    "HA_S2_APP": env["HA_APP_CONTAINER"],
                    "HA_S2_WARM_APP": env.get("HA_WARM_APP_CONTAINER", ""),
                },
                capture_output=True, check=True, timeout=30,
            ).stdout
        )["services"]["unbottled-edge"]["labels"]
        live = json.loads(
            command(
                "docker", "inspect", "-f", "{{json .Config.Labels}}",
                env.get("HA_EDGE_LABEL_CONTAINER", "next-vibe-edge"),
            )
        )
        if {k: v.replace("$$", "$") for k, v in expected.items()} != {
            k: v for k, v in live.items() if k.startswith("caddy")
        }:
            site = "labels"
    return {
        key: ", ".join(names)
        for key, names in (
            ("behindRelease", behind),
            ("notInRelease", changed_here),  # Newer than the release or edited here.
            ("siteDiffers", [site] if site else []),
        )
        if names
    }


def newly_standing(db, key, problem, now):
    """True when a standing problem changed or was last reported a day ago."""
    before = reporter.load_setting(db, key, None)
    if not problem:
        if before:
            reporter.save_setting(db, key, None)
        return False
    if before and before["problem"] == problem and now - before["at"] < 86400:
        return False
    reporter.save_setting(db, key, {"problem": problem, "at": now})
    return True


def acme_http_retry_details(event):
    details = {"caddyCause": "http-client-retrying"}
    url = event.get("url")
    if isinstance(url, str):
        try:
            parsed = urlsplit(url)
            issuer = ACME_ISSUERS.get(parsed.hostname)
        except ValueError:
            issuer = None
        if issuer and parsed.scheme == "https":
            details["acmeIssuer"] = issuer
            endpoint = parsed.path.removeprefix("/acme/").partition("/")[0]
            phase = ACME_PHASES.get(endpoint.removesuffix("-v3"))
            if phase:
                details["acmePhase"] = phase
    error = event.get("error")
    if isinstance(error, str):
        lower = error.casefold()
        for marker, label in ACME_HTTP_FAILURES:
            if marker in lower:
                details["httpRetryFailure"] = label
                break
    return details


def sanitize_edge_path(value):
    if not isinstance(value, str):
        return None
    path = value.split("?", 1)[0]
    if path in ("/_ha/admit", "/_ha/dispatch", "/_ha/ready") or AI_DIAGNOSTIC_PATH.fullmatch(path):
        return path
    return None


def classify_upstream_target(upstream):
    if not isinstance(upstream, str) or not upstream:
        return None
    if upstream in ("127.0.0.1:19381", "[::1]:19381"):
        return "origin-loopback"
    if upstream in ("127.0.0.1:19382", "[::1]:19382"):
        return "peer-loopback"
    # Caddy logs the configured dial placeholder. Fresh admission chooses
    # between the local and peer loopback listeners, including its shed fallback.
    if upstream in (
        "{http.vars.edge_first_lane}",
        "{http.vars.edge_other_lane}",
        "{http.vars.edge_shed_lane}",
    ):
        return "selected-loopback"
    if upstream.endswith(":443"):
        return "peer-edge"
    if upstream.endswith(":3000"):
        return "app-origin"
    if upstream.endswith(":3099"):
        return "readiness-origin"
    return "other"


def incomplete_response_details(event, error_lower):
    details = {}
    if error_lower.startswith("writing:"):
        details["responsePhase"] = "writing"
    elif error_lower.startswith("reading:"):
        details["responsePhase"] = "reading"
    target = classify_upstream_target(event.get("upstream"))
    if target:
        details["targetClass"] = target
    request = event.get("request")
    if not isinstance(request, dict):
        return details
    protocol = request.get("proto")
    if protocol in ("HTTP/1.0", "HTTP/1.1", "HTTP/2.0", "HTTP/3.0"):
        details["httpProtocol"] = protocol
    method = request.get("method") if isinstance(request.get("method"), str) else ""
    headers = request.get("headers")
    hdrs = (
        {k.lower(): v for k, v in headers.items() if isinstance(k, str)}
        if isinstance(headers, dict)
        else {}
    )
    remote_ip = request.get("remote_ip")
    if isinstance(remote_ip, str):
        try:
            peer = ipaddress.ip_address(remote_ip)
        except ValueError:
            peer = None
        if isinstance(peer, ipaddress.IPv6Address) and peer.ipv4_mapped:
            peer = peer.ipv4_mapped
        if peer is not None:
            if peer.is_loopback:
                details["edgeHop"] = "internal-loopback"
            elif hdrs.get("x-ha-relay") == ["1"]:
                details["edgeHop"] = "peer-relay-in"
            else:
                details["edgeHop"] = "public-edge"
    raw_uri = request.get("uri")
    path = raw_uri.split("?", 1)[0] if isinstance(raw_uri, str) else ""
    dest = next(
        (v.lower() for v in (hdrs.get("sec-fetch-dest") or []) if isinstance(v, str)),
        "",
    )
    if path in ("/_ha/admit", "/_ha/dispatch", "/_ha/ready"):
        req_class = "admission-probe"
    elif hdrs.get("range") and (
        dest in ("audio", "video") or path.lower().endswith(MEDIA_EXTENSIONS)
    ):
        req_class = "media-range"
    elif hdrs.get("rsc") == ["1"] and (
        hdrs.get("next-router-prefetch") == ["1"]
        or hdrs.get("next-router-segment-prefetch")
    ):
        req_class = "rsc-prefetch"
    elif hdrs.get("rsc") == ["1"]:
        req_class = "rsc-navigation"
    elif path.startswith("/ws"):
        req_class = "websocket"
    elif path.startswith("/_next/"):
        req_class = "next-asset"
    elif path.startswith("/api/"):
        req_class = "api"
    elif method in ("GET", "HEAD"):
        req_class = "page"
    else:
        req_class = "other"
    details["requestClass"] = req_class
    if (
        method == "GET"
        and dest == "document"
        and hdrs.get("sec-fetch-mode") == ["navigate"]
        and hdrs.get("sec-fetch-user") == ["?1"]
    ):
        # This describes the start of the request. The abort can still be a
        # network failure, so this signal has no effect on severity.
        details["requestTrigger"] = "user-activated-navigation"
    agent = next(
        (v.lower() for v in (hdrs.get("user-agent") or []) if isinstance(v, str)), ""
    )
    details["clientClass"] = (
        "none"
        if not agent
        else "automated"
        if re.search(r"bot|crawl|spider|slurp|curl|wget|python|go-http|java/|okhttp|headless|preview", agent)
        else "browser"
        if agent.startswith("mozilla/")
        else "other"
    )
    # Evidence for "old open tabs" vs current clients and for server-attributable
    # slowness: the client's build (Next deployment id, first 10 hex chars) and a
    # duration bucket. Bounded values only, so reports still group.
    deployment = next(
        (v for v in (hdrs.get("x-deployment-id") or []) if isinstance(v, str)), ""
    )
    details["clientBuild"] = (
        deployment[:10] if re.fullmatch(r"[0-9a-f]{10,64}", deployment) else "none"
    )
    duration = event.get("duration")
    if isinstance(duration, (int, float)) and not isinstance(duration, bool):
        details["durationBucket"] = (
            "under-100ms" if duration < 0.1 else "100-500ms" if duration < 0.5 else "over-500ms"
        )
    if path and req_class in ("page", "rsc-prefetch", "rsc-navigation"):
        localized_path = LOCALE_PREFIX.sub("", path, count=1)
        section = localized_path.removeprefix("/").partition("/")[0]
        details["pageSection"] = PAGE_SECTIONS.get(section, "other" if section else "home")
    return details


def request_uuid(value):
    return value if isinstance(value, str) and UUID_RE.fullmatch(value) else None


DISCONNECT_QUERY_LIMIT = 200
# A relay hop's canceled caller is proven by the public edge's receipt for the
# same request. When the public edge is the peer, its collector can be
# minutes late by nothing but its deploy gap ("app replacement canary pending;
# collection deferred", prod 2026-12-18 20:28 S1 during r1218o: S2 reported
# rd2t at once, S1 recorded the client's 7 ms cancel minutes later). Keep the
# relay row pending for this long before reporting it unproven.
RELAY_PROOF_WAIT_SECONDS = 1200
DISCONNECT_QUERY_BYTES = DISCONNECT_QUERY_LIMIT * 37


def export_public_disconnect_ids(path, supplied):
    """Return only exact UUID matches, from the committed public-hop receipts."""
    ids = supplied.splitlines()
    if (
        len(supplied) > DISCONNECT_QUERY_BYTES
        or len(ids) > DISCONNECT_QUERY_LIMIT
        or any(not request_uuid(value) or value != value.lower() for value in ids)
    ):
        return 2
    if not ids or not path.is_file():
        return 0
    with closing(sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True)) as db:
        if not db.execute(
            "SELECT 1 FROM sqlite_schema WHERE name='public_response_disconnects'"
        ).fetchone():
            return 0
        for request_id, in db.execute(
            "SELECT request_id FROM public_response_disconnects WHERE request_id IN ("
            + ",".join("?" for _ in ids) + ")",
            ids,
        ):
            print(request_id)
    return 0


def peer_public_disconnect_ids(env, request_ids):
    peer = env.get("HA_PEER_WG")
    if not peer or not request_ids:
        return set()
    try:
        address = str(ipaddress.ip_address(peer))
        state = Path(env.get("HA_STATE_DIR", "/var/lib/ha-failover"))
        result = subprocess.run(
            [
                "ssh", "-T", "-i", env.get("HA_PEER_KEY", "/root/.ssh/ha-peer"),
                "-o", "BatchMode=yes", "-o", "IdentitiesOnly=yes",
                "-o", "ConnectTimeout=5", "-o", "StrictHostKeyChecking=yes",
                "-o", f"UserKnownHostsFile={state / 'peer.known_hosts'}",
                f"root@{address}", "public-disconnect-ids",
            ],
            input="".join(request_id + "\n" for request_id in request_ids),
            capture_output=True,
            text=True,
            timeout=12,
        )
    except (ValueError, OSError, subprocess.SubprocessError):
        return set()
    matches = set(result.stdout.splitlines())
    return matches if result.returncode == 0 and matches.issubset(request_ids) else set()


def peer_renewed_certificate(env, hostname, first, last):
    """Whether the peer's certificate for this name was issued during these
    lookups. The issuer may ask either box for the peer's token: Caddy logs the
    unknown token, then relays the request to the peer, which answers it."""
    try:
        address = str(ipaddress.ip_address(env.get("HA_PEER_WG")))
        context = ssl.create_default_context()
        with (
            socket.create_connection((address, 443), timeout=5) as raw,
            context.wrap_socket(raw, server_hostname=hostname) as tls,
        ):
            issued = ssl.cert_time_to_seconds(tls.getpeercert()["notBefore"])
        asked = [
            datetime.datetime.fromisoformat(at[:19] + "+00:00").timestamp()
            for at in (first, last)
        ]
    except (KeyError, TypeError, ValueError, OSError):
        return False
    # The issuer dates a certificate up to an hour back.
    return asked[0] - 3900 <= issued <= asked[1] + 60


def incomplete_response_request_id(event):
    request = event.get("request")
    headers = request.get("headers") if isinstance(request, dict) else None
    if not isinstance(headers, dict):
        return None
    for key, values in headers.items():
        if (
            key.lower() == "x-vibe-edge-request-id"
            and isinstance(values, list)
            and len(values) == 1
        ):
            request_id = request_uuid(values[0])
            return request_id.lower() if request_id else None
    return None


def response_writer_peer_closed(logger, details, error):
    if (
        logger != "http.handlers.reverse_proxy"
        or "edgeHop" not in details
        or details.get("requestClass") == "admission-probe"
    ):
        return False
    # Caddy's copy loop prefixes ResponseWriter errors with "writing:".
    # A closed HTTP/2 stream or TCP write error identifies the immediate
    # downstream peer. At inner hops that peer can itself be another proxy.
    return (
        error == "writing: client disconnected"
        or (
            details.get("httpProtocol") == "HTTP/2.0"
            and error in ("writing: stream closed", "writing: http2: stream closed")
        )
        # ETIMEDOUT on a write: the peer stopped acknowledging our bytes
        # until the kernel gave up retransmitting (prod H5fcAMDkjmOX2rC9
        # 2026-12-18 21:39 S1: a mobile client's page response, public hop).
        or re.fullmatch(
            r"writing: write tcp\S* \S+->\S+: write: (?:broken pipe|connection reset by peer|connection timed out)",
            error,
        ) is not None
    )


def response_read_canceled(logger, details, error, request_id):
    # The HTTP proxy reads with the incoming request's context. A canceled
    # context at ingress identifies the client side; at an inner hop the
    # caller is another proxy, whose own cancellation needs corroboration.
    # An admission check runs inside the visitor's request and ends with it
    # (prod 33mbLVs0 2026-12-27 22:11:46 S1: the visitor's read ended after
    # 11 ms, the check it was waiting for one millisecond later). It counts
    # only when it names that request, so the public receipt can prove it.
    return (
        logger == "http.handlers.reverse_proxy"
        and error == "reading: context canceled"
        and "edgeHop" in details
        and (
            details.get("requestClass") != "admission-probe"
            or (request_id is not None and details["edgeHop"] != "public-edge")
        )
        and details.get("targetClass") in (
            "origin-loopback", "peer-loopback", "selected-loopback", "peer-edge", "app-origin",
        )
        # Every client protocol cancels the request context when the client
        # goes away; HTTP/1.0 scanners leaving a page after its headers were
        # reported as unexplained (prod rd2tYT 2026-12-19 11:32 S2, MSIE 8 UA
        # from a hosting network, left /en-GLOBAL/story after 84 ms).
        and details.get("httpProtocol") in HTTP_PROTOCOLS
    )


EDGE_UPLOAD_RECEIPT_MESSAGE = "Edge upload receipt"  # same string in request-receipts.ts
API_WRITE_LOGGER = "http.log.access.unbottled_api_write"
API_READ_LOGGER = "http.log.access.unbottled_api_read"
API_ACCESS_LOGGERS = (API_WRITE_LOGGER, API_READ_LOGGER)
# Reads that carry no browser request id: only the edge's own ids and the status.
PAGE_READ_LOGGER = "http.log.access.unbottled_page_read"
WS_ACCESS_LOGGER = "http.log.access.unbottled_websocket"
WS_CLOSE_LOGGER = "http.handlers.reverse_proxy.ws_close"
CLIENT_TRANSPORT_LOGGERS = (
    *API_ACCESS_LOGGERS, PAGE_READ_LOGGER, WS_ACCESS_LOGGER, WS_CLOSE_LOGGER,
)
HTTP_PROTOCOLS = ("HTTP/1.0", "HTTP/1.1", "HTTP/2.0", "HTTP/3.0")
TRANSPORT_ROUTE_PHASES = (
    "ingress", "drained-peer-admission", "peer-relay", "readiness",
    "handoff-local", "handoff-peer", "drain-peer", "peer-first-selection",
    "local-first-selection",
)
PROXY_ERROR_CLASSES = (
    "client-body-aborted", "client-body-read", "upstream-body-write",
    "upstream-connection-break", "upstream-dial", "upstream-timeout",
    "relay-tls", "body-copy-other", "upstream-other",
)


def client_transport_archive(line, timestamp):
    """Keep exact request IDs and transport outcomes in the private archive."""
    try:
        event = json.loads(line)
    except ValueError:
        return None
    if not isinstance(event, dict):
        return None
    return client_transport_record(event, timestamp)


def client_transport_record(event, timestamp):
    logger = event.get("logger")
    if logger not in CLIENT_TRANSPORT_LOGGERS:
        return None
    id_key = (
        "api_request_id" if logger in API_ACCESS_LOGGERS
        else "edge_request_id" if logger == PAGE_READ_LOGGER
        else "ws_request_id"
    )
    request_id = request_uuid(event.get(id_key))
    if not request_id:
        return None
    receipt = {"logger": logger, "timestamp": timestamp, id_key: request_id}
    if logger == WS_CLOSE_LOGGER:
        labels = {
            "hop": ("public-edge", "relayed-edge", "peer-relay", "origin"),
            "route_phase": TRANSPORT_ROUTE_PHASES,
            "http_protocol": HTTP_PROTOCOLS,
            "side": ("downstream", "upstream", "proxy"),
            "operation": (
                "read", "write", "upgrade-flush", "upgrade-hijack",
                "request-context", "graceful-close", "stream-timeout",
            ),
            "result": (
                "eof", "reset", "broken-pipe", "cancelled", "connection-closed",
                "timeout", "io-error", "shutdown-or-reload",
            ),
        }
    else:
        status = event.get("status")
        if type(status) is not int or (status != 0 and not 100 <= status <= 599):
            return None
        receipt["status"] = status
        duration = event.get("duration")
        if type(duration) in (int, float) and 0 <= duration <= 2**43:
            receipt["elapsed_ms"] = int(duration * 1000)
        for key in ("edge_ingress_request_id", "edge_request_id"):
            edge_id = request_uuid(event.get(key))
            if edge_id:
                receipt[key] = edge_id
        labels = {
            "edge_phase": TRANSPORT_ROUTE_PHASES,
            "edge_error_class": PROXY_ERROR_CLASSES,
            "upstream_error_class": PROXY_ERROR_CLASSES,
            "api_http_protocol": HTTP_PROTOCOLS,
            "ws_http_protocol": HTTP_PROTOCOLS,
        }
        if logger == API_WRITE_LOGGER:
            length = event.get("request_content_length")
            if isinstance(length, str) and re.fullmatch(r"[0-9]{1,16}", length):
                length = int(length)
            for key, value in (
                ("bytes_read", event.get("bytes_read")),
                ("request_content_length", length),
            ):
                if type(value) is int and 0 <= value <= 2**53 - 1:
                    receipt[key] = value
        elif event.get("ws_connect") is True or event.get("ws_connect") == "true":
            receipt["ws_connect"] = True
    for key, values in labels.items():
        value = event.get(key)
        if value in values:
            receipt[key] = value
    if (
        logger == API_WRITE_LOGGER
        and not event.get("edge_error_class")
        and not event.get("upstream_error_class")
        and receipt.get("status") in (0, 499)
        and "bytes_read" in receipt
        and "request_content_length" in receipt
        and receipt["bytes_read"] < receipt["request_content_length"]
    ):
        # A native Caddy cancellation can bypass the proxy error handler.
        # The short body proves the upload ended early even without its label.
        receipt["edge_error_class"] = "client-body-aborted"
    return receipt


def originating_edge_request_id(receipt):
    """Edge request id when this receipt is from the hop the browser reached.

    ingress.caddy stamps a direct request with the edge's own UUID and an
    authenticated peer relay keeps the originating edge's id, so the relayed
    hop logs the same edge_ingress_request_id under its own edge_request_id.
    Only the originating hop saw the browser: a status 0 or an early end at a
    relayed hop says the relaying edge left, not that the client did.
    """
    ingress = receipt.get("edge_ingress_request_id")
    if not ingress or ingress != receipt.get("edge_request_id"):
        return None
    return ingress


def public_write_abandoned(receipt):
    """Edge request id of a public API write the client left before any answer.

    The api_write access log only runs at the public site. Status 0 with the
    whole body read and no proxy error class means the browser cancelled while
    the edge waited for the upstream (prod 12-19 00:00:51 S1: a web-vitals
    beacon left after 85 ms; the inner peer hop logged "reading: context
    canceled" and, without this proof, reported it as an unexplained relay
    cancel).
    """
    if (
        receipt.get("logger") != API_WRITE_LOGGER
        or receipt.get("status") != 0
        or "edge_error_class" in receipt
        or "upstream_error_class" in receipt
        or "bytes_read" not in receipt
        or receipt.get("bytes_read") != receipt.get("request_content_length")
    ):
        return None
    return originating_edge_request_id(receipt)


def public_read_ended_cleanly(receipt):
    """Edge request id of a public read that ended without a proxy error.

    Caddy writes no "aborting" line at the public hop when the browser resets
    a GET while the hop is still copying the body: the copy stops on the
    canceled request context, which Caddy does not log as an error. The inner
    hop then logs its own writer or read cancel (prod 1X1U 2026-12-19
    10:12:36 S1: GET /api/fr-FR/vibe/help-tool from an in-app browser, the
    127.0.0.1 relay listener's write got "broken pipe" after 83 ms, while the
    page's WebSocket closed in the same millisecond). This receipt is only
    used to match such an inner-hop break by the exact edge request id: had
    the public hop itself failed, it would carry an edge or upstream error
    class (or log its own abort line, which is proof already).
    """
    if "edge_error_class" in receipt or "upstream_error_class" in receipt:
        return None
    logger, status = receipt.get("logger"), receipt.get("status")
    if type(status) is not int:
        return None
    if logger in (API_READ_LOGGER, PAGE_READ_LOGGER) and status < 500:
        return originating_edge_request_id(receipt)
    # Caddy records 0 (native reverse_proxy cancel before response headers) or
    # 499 when the incoming request cancels before the WebSocket upgrade or
    # /ws/events response starts. Match the originating edge's UUID to the
    # inner cancel. A completed 101/200 only proves the stream opened, so its
    # access status cannot tell which end later closed it.
    if logger == WS_ACCESS_LOGGER and status in (0, 499):
        return originating_edge_request_id(receipt)
    return None


def edge_upload_receipt(event):
    """Receipt for an API upload the edge saw end early (client gone mid-body).

    Caddy logs these as status 0 (or 499) with bytes_read below the announced
    Content-Length. The report carries only the browser's request id and the
    byte counts; the client-log intake stores it so the browser's later
    failure report says where the upload died, even when no app node ever saw
    the request.
    """
    if event.get("logger") != API_WRITE_LOGGER:
        return None
    receipt = client_transport_record(event, None)
    if not receipt or receipt["status"] not in (0, 499):
        return None
    read = receipt.get("bytes_read")
    announced = receipt.get("request_content_length")
    elapsed = receipt.get("elapsed_ms")
    if (
        receipt.get("edge_error_class") != "client-body-aborted"
        or event.get("upstream_error_class") not in (None, "", "client-body-aborted")
        or read is None
        or announced is None
        or read >= announced
        or elapsed is None
    ):
        return None
    details = {
        "edgeReceiptRequestId": receipt["api_request_id"],
        "bytesRead": read,
        "contentLength": announced,
        "elapsedMs": elapsed,
    }
    if "edge_ingress_request_id" in receipt:
        details["edgeIngressRequestId"] = receipt["edge_ingress_request_id"]
    return "warn", EDGE_UPLOAD_RECEIPT_MESSAGE, details, None


def dns_probe_failure_fields(reason):
    text = reason.lower()
    http_match = re.search(r"\bhttp ([1-5]\d\d)\b", text)
    transfer = re.search(
        r"\(curl_exit=([1-9][0-9]{0,2}) phase=(connect|tls|response-headers|response-transfer)\)$",
        text,
    )
    if transfer:
        exit_code, phase = transfer.groups()
        timeout = {
            "connect": "connect-timeout",
            "tls": "tls-timeout",
            "response-headers": "headers-timeout",
            "response-transfer": "transfer-timeout",
        }
        details = {
            "probeFailure": timeout[phase] if exit_code == "28" else "transport-failure",
            "probePhase": phase,
            "probeCurlExit": exit_code,
        }
        if http_match:
            details["probeStatus"] = http_match.group(1)
        return details
    if http_match:
        failure = f"http-{http_match.group(1)}"
    elif "phase=connect" in text:
        failure = "connect-timeout"
    elif "phase=tls" in text:
        failure = "tls-timeout"
    elif "phase=response-headers" in text:
        failure = "headers-timeout"
    elif "phase=response-transfer" in text:
        failure = "transfer-timeout"
    elif "served by" in text:
        failure = "wrong-upstream"
    elif "body lacks expected marker" in text:
        failure = "body-mismatch"
    else:
        failure = "other"
    details = {"probeFailure": failure}
    if failure == "http-503":
        details.update(probe_readiness_fields(dict(READINESS_KV.findall(reason))))
    return details


def runtime_diagnostic_receipt(role, line, domain, env=None):
    """Return bounded reporting labels and safe receipt metadata.

    Never forward SQL, raw request data, IPs, credentials, or third-party TLS names.
    """
    if role == "postgres":
        match = PG_LEVEL.match(line)
        if match:
            pid, prefix_sqlstate, app, source, message = match.groups()
            if source not in ("ERROR", "WARNING", "FATAL", "PANIC"):
                return None
            verbose_sqlstate = PG_SQLSTATE.match(message)
            if verbose_sqlstate:
                message = message[verbose_sqlstate.end():]
            sqlstate = prefix_sqlstate or (verbose_sqlstate[1] if verbose_sqlstate else None)
            cause = next(
                (
                    name
                    for pattern, name in PG_CAUSES
                    if re.search(pattern, message, re.I)
                ),
                "other diagnostic",
            )
            app_class = app if app in PG_APPLICATIONS else ("other" if app else "unspecified")
            details = {"postgresApplication": app_class}
            if pid and cause in (
                "connection terminated", "statement canceled", "recovery conflict", "undefined column",
                "database does not exist", "role does not exist", "parallel worker terminated",
            ):
                details["postgresBackendPid"] = int(pid)
            if sqlstate:
                details["postgresSqlstate"] = sqlstate
            if cause == "undefined column":
                if PG_UNDEFINED_TARGET_COLUMN.match(message):
                    details["postgresColumnContext"] = "relation-target"
                else:
                    reference = PG_UNDEFINED_COLUMN_REFERENCE.match(message)
                    if reference:
                        # PostgreSQL formats resolver misses as either a bare
                        # column or a qualified reference. Record only the
                        # shape, never any identifier or statement text.
                        details["postgresColumnContext"] = (
                            "reference"
                            if "." not in re.sub(PG_QUOTED_IDENTIFIER, "", reference["reference"])
                            else "qualified-reference"
                        )
            for prefix, diagnostic in PG_DIAGNOSTIC_DETAILS:
                if message.casefold().startswith(prefix):
                    details["postgresDiagnostic"] = diagnostic
                    break
            if pid and source == "FATAL" and cause == "other diagnostic" and "postgresDiagnostic" not in details:
                # Preserve a bounded handle for finding the original line on the host.
                details["postgresBackendPid"] = int(pid)
            return (
                "warn" if source == "WARNING" else "error",
                f"PostgreSQL {source}: {cause}",
                details,
                None,
            )
    elif role == "app":
        unprefixed = re.sub(r"^\[\d{2}:\d{2}:\d{2}(?:\.\d+)?\]\s*", "", line)
        indented = bool(unprefixed) and unprefixed[0].isspace()
        line = unprefixed.lstrip()
        if re.match(
            r"\(node:\d+\) \[AISDK_DEP_IMAGE_CONTENT_PART\] DeprecationWarning:", line
        ):
            return "warn", "AI SDK deprecated image content part", {}, None
        warning = NODE_WARNING.match(line)
        if warning:
            code, kind = warning.groups()
            details = {
                "nodeWarningKind": kind if kind in NODE_WARNING_KINDS else "other"
            }
            if code and NODE_WARNING_CODE.fullmatch(code):
                details["nodeWarningCode"] = code
            elif kind == "DeprecationWarning":
                details["nodeWarningCodeState"] = "unlisted" if code else "missing"
                message = line[warning.end():].lstrip()
                if (code and code.startswith("AISDK_")) or message.startswith(
                    ("AI SDK Warning:", "AI SDK Warning (")
                ):
                    details["nodeWarningFamily"] = "ai-sdk"
                    if code:
                        # SDK-generated codes may contain encoded setting and provider names.
                        details["nodeWarningCodeDigest"] = hashlib.sha256(
                            code.encode("ascii")
                        ).hexdigest()[:16]
            return "warn", "Node runtime warning", details, None
        if line.startswith(
            "Error: The Server Reference ID did not match the expected format."
        ):
            return "error", "App renderer rejected an invalid server reference", {}, None
        if "Docker unavailable (continuing without managed DB)" in line and "⚠" in line:
            return "warn", "App startup could not reach Docker for managed database", {}, None
        if not indented:
            lower = line.lower()
            if "fatal error:" in lower or "javascript heap out of memory" in lower:
                kind = "heap-oom" if "heap" in lower or "allocation failed" in lower else "fatal"
                return "error", "App runtime fatal error", {"appFatalKind": kind}, None
            if "eaddrinuse" in lower:
                return "error", "App runtime fatal error", {"appFatalKind": "address-in-use"}, None
            if (
                "unhandledpromiserejection" in lower
                or "err_unhandled_rejection" in lower
                or re.match(r"^(?:\(node:\d+\)\s+)?unhandled\s+rejection\b", lower)
            ):
                return (
                    "error",
                    "App runtime uncaught exception",
                    {"appCrashKind": "unhandled-rejection"},
                    None,
                )
            if "uncaughtexception" in lower or re.match(r"^uncaught\s+exception\b", lower):
                return (
                    "error",
                    "App runtime uncaught exception",
                    {"appCrashKind": "uncaught-exception"},
                    None,
                )
            if (
                "segmentation fault" in lower
                or "aborted (core dumped)" in lower
                or lower.startswith("bus error")
            ):
                return "error", "App runtime fatal error", {"appFatalKind": "signal-crash"}, None
    elif role == "redis":
        match = REDIS_SEVERITY_LINE.match(line)
        body = match.group(1) if match else line
        lower = body.lower()
        if not match and not any(
            marker in lower
            for marker in (
                "oom command not allowed",
                "misconf",
                "background saving error",
                "background aof rewrite error",
                "possible security attack",
                "fatal",
            )
        ):
            return None
        if "possible security attack" in lower and "cross protocol" in lower:
            # An HTTP client reached the Redis port (prod 2026-12-15 02:34,
            # a container on the app network). Redis aborts the connection;
            # the peer address is a private container address, kept as the
            # evidence for finding the sender.
            peer = re.search(r"connection from (\d{1,3}(?:\.\d{1,3}){3}):\d+", lower)
            details = {"redisCause": "cross-protocol-connection"}
            if peer and re.match(r"(?:10|127|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.", peer.group(1)):
                details["peerAddress"] = peer.group(1)
            return "warn", "Redis refused an HTTP request on its port", details, None
        if "background saving error" in lower or "can't save in background" in lower:
            return "error", "Redis runtime error", {"redisCause": "background-save-failed"}, None
        if "aof" in lower and ("error" in lower or "failed" in lower):
            return "error", "Redis runtime error", {"redisCause": "aof-rewrite-failed"}, None
        if "oom" in lower or "maxmemory" in lower:
            return "error", "Redis runtime error", {"redisCause": "oom-maxmemory"}, None
        if "misconf" in lower:
            return "error", "Redis runtime error", {"redisCause": "misconf"}, None
        if "overcommit_memory" in lower:
            return "warn", "Redis runtime warning", {"redisCause": "overcommit-warning"}, None
        if "transparent huge pages" in lower:
            return "warn", "Redis runtime warning", {"redisCause": "thp-warning"}, None
        if "warning" in lower:
            return "warn", "Redis runtime warning", {"redisCause": "other"}, None
        return "error", "Redis runtime error", {"redisCause": "other"}, None
    elif role == "minio":
        lower = line.lower()
        is_warn = bool(re.search(r"\bwarning\b", lower))
        is_err = bool(re.search(r"\b(?:error|fatal|panic)\b", lower)) or "unable to " in lower
        if not (is_warn or is_err):
            return None
        if "replication" in lower or "unable to replicate " in lower:
            cause = "replication-failed"
        elif "no space left" in lower or "storage full" in lower:
            cause = "storage-full"
        elif "disk" in lower or "drive" in lower or "i/o error" in lower:
            cause = "disk-error"
        elif "access denied" in lower or "signature" in lower or "invalid credentials" in lower:
            cause = "auth-error"
        elif "timeout" in lower or "connection refused" in lower or "no such host" in lower:
            cause = "network-error"
        else:
            cause = "other"
        if is_err:
            return "error", "MinIO runtime error", {"minioCause": cause}, None
        return "warn", "MinIO runtime warning", {"minioCause": cause}, None
    elif role == "dns-health":
        removed = DNS_HEALTH_REMOVED.search(line)
        if removed:
            details = {"targetNode": removed.group(1), "dnsHealthEvent": "removed-from-rotation"}
            _, marker, reason = line[removed.end():].partition("; last probe: ")
            if marker:
                details.update(dns_probe_failure_fields(reason))
            return (
                "error",
                "HA DNS health removed node from rotation",
                details,
                None,
            )
        no_origin = DNS_HEALTH_NO_ORIGIN.search(line)
        if no_origin:
            origins = no_origin.group(1).lower()
            states = dict(DNS_HEALTH_ORIGIN_STATE.findall(origins))
            details = {f"dnsOrigin{node.upper()}": state for node, state in states.items()}
            if "probe-failed" in origins:
                return (
                    "error",
                    "HA DNS health has no passing origin",
                    {"dnsHealthEvent": "no-passing-origin-probe-failed", **details},
                    None,
                )
            return (
                "warn",
                "HA DNS health has no passing origin during drain",
                {"dnsHealthEvent": "no-passing-origin-during-drain", **details},
                None,
            )
        probe_fail = DNS_HEALTH_PROBE_FAIL.search(line)
        if probe_fail:
            target, reason = probe_fail.groups()
            details = {"targetNode": target, **dns_probe_failure_fields(reason)}
            return "warn", "HA DNS health probe failing", details, None
        return None
    elif role == "pdns":
        lower = line.lower()
        if "received question from socket which had no remote address, dropping" in lower:
            # PowerDNS 4.9 looks up the TCP peer after accept() and before any
            # DNS read. Only ENOTCONN establishes that the peer was gone.
            if "(transport endpoint is not connected)" not in lower:
                return (
                    "warn",
                    "PowerDNS could not identify a TCP client before reading its query",
                    {"pdnsCause": "tcp-peer-lookup-failed", "pdnsSocketStage": "before-query-read"},
                    None,
                )
            return (
                "warn",
                "PowerDNS closed a TCP query connection its client had already reset",
                {"pdnsCause": "tcp-client-reset", "pdnsSocketStage": "before-query-read"},
                None,
            )
        if "axfr-out" in lower and "may not request axfr" in lower:
            # A scanner asking for a zone transfer; PowerDNS refuses it (prod
            # 2026-12-15 02:41). The refusal is the designed answer.
            return "warn", "PowerDNS refused a zone transfer request", {"pdnsCause": "axfr-refused"}, None
        if re.search(r"\b(?:error|fatal|unable to|failed|cannot)\b", lower):
            return "error", "PowerDNS runtime error", {"pdnsCause": "other"}, None
        return None
    elif role == "wg-forward":
        lower = line.lower()
        if " is down" in lower or "has no server available" in lower or "[alert]" in lower:
            cause = "backend-down" if (" is down" in lower or "no server available" in lower) else "alert"
            return "error", "WireGuard TCP forwarder backend down", {"forwarderCause": cause}, None
        if "[warning]" in lower:
            return "warn", "WireGuard TCP forwarder warning", {"forwarderCause": "warning"}, None
        return None
    elif role == "caddy":
        try:
            event = json.loads(line)
        except ValueError:
            return None
        if not isinstance(event, dict):
            return None
        upload_receipt = edge_upload_receipt(event)
        if upload_receipt:
            return upload_receipt
        level = event.get("level")
        logger = event.get("logger") if isinstance(event.get("logger"), str) else ""
        if level == "info" and logger.startswith("tls.issuance.acme"):
            site = acme_site(event.get("identifier"), domain)
            outcome = acme_outcome_receipt(event) if site else None
            if outcome:
                message, details = outcome
                return "info", message, {"acmeSite": site, **details}, None
        if level not in ("warn", "error", "fatal", "panic"):
            return None
        level = "warn" if level == "warn" else "error"
        request = event.get("request")
        host = request.get("host") if isinstance(request, dict) else None
        # A shared edge can serve other applications. Keep their requests and
        # certificate identifiers out of this project's monitor.
        names = [host, event.get("identifier"), event.get("domain")]
        first_error = event.get("first_error")
        if isinstance(first_error, dict) and isinstance(first_error.get("request"), dict):
            names.append(first_error["request"].get("host"))
        for key in ("identifiers", "sans"):
            if isinstance(event.get(key), list):
                names.extend(event[key])
        if logger == "tls" or logger.startswith("tls."):
            names.append(event.get("server_name"))
            err_text = event.get("error")
            if isinstance(err_text, str):
                tls_match = TLS_ERROR_IDENTIFIER.search(err_text)
                if tls_match:
                    names.append(
                        tls_match.group(1) or tls_match.group(2) or tls_match.group(3)
                    )
        identified = [
            value.lower().partition(":")[0].removeprefix("*.")
            for value in names
            if isinstance(value, str) and value
        ]
        if identified and not any(
            domain and (name == domain or name.endswith("." + domain))
            for name in identified
        ):
            return None
        message = event.get("msg")
        if message == "handled request":
            if logger != reporter.FAILURE_LOGGER:
                return None  # The same request can also appear in the write log.
            if reporter.is_reportable_failure(event) and not reporter.is_app_counted(
                event
            ):
                return None  # The edge reporter owns this exact failure.
            status = event.get("status")
            if type(status) is not int or not 400 <= status < 600:
                return None
            if reporter.is_hosting_shed(event):
                return None  # Counted by the app with its evidence.
            if reporter.is_app_handled_outcome(event):
                return None  # Logged and counted by the app and its proxy.
            if reporter.is_app_counted(event):
                surface = "application capacity"
            elif event.get("edge_path") == "/_ha/admit":
                surface = "admission"
            elif reporter.is_health_or_drain_check(event):
                surface = "health or drain check"
            else:
                surface = "request"
            details = reporter.request_dispatch_fields(event)
            for src, dst in (
                ("edge_phase", "edgePhase"),
                ("upstream_readiness", "upstreamReadiness"),
                ("surface", "surface"),
            ):
                val = event.get(src)
                if isinstance(val, str) and val:
                    details[dst] = val[:64]
            err_class = event.get("edge_error_class") or event.get(
                "upstream_error_class"
            )
            if isinstance(err_class, str) and err_class:
                details["edgeErrorClass"] = err_class[:64]
            edge_path = sanitize_edge_path(event.get("edge_path"))
            if edge_path:
                details["edgePath"] = edge_path
            probe_detail = reporter.readiness_detail(event)
            if probe_detail:
                details["upstreamReadinessDetail"] = probe_detail
            sample_at = event.get("readiness_sample_at")
            if isinstance(sample_at, str) and PROBE_STARTED.fullmatch(sample_at):
                details["readinessSampleAt"] = sample_at
            request_id = reporter.edge_failure_request_id(event)
            if (
                surface in ("admission", "health or drain check")
                and event.get("upstream_readiness") == "v1-renderer-cpu-steal"
            ):
                # The edge's own health probe found the local renderer paused
                # by hypervisor CPU steal and routed to the peer: the same
                # observation the readiness unit reports, so it joins that
                # steal group instead of an error per probe (prod 9LVR / Xo2b
                # 2026-12-20 00:50 and 02:00 S1: /_ha/admit and /_ha/ready
                # 503 at 62-83% steal, 0 user requests failed on either edge).
                # User requests under steal keep "Caddy request returned".
                return (
                    "warn",
                    "HA app readiness: renderer paused by host CPU steal",
                    details,
                    request_id,
                )
            return level, f"Caddy {surface} returned HTTP {status}", details, request_id
        if not isinstance(message, str):
            return level, "Caddy entry without a message", {}, None
        cause = CADDY_MESSAGES.get(message)
        details = {}
        if message.startswith("server is listening only on the HTTP port"):
            cause = "HTTP-only listener"
            port = event.get("http_port")
            if type(port) is int and 0 < port <= 65535:
                details["listenerPort"] = str(port)
            server = event.get("server_name")
            if isinstance(server, str) and CADDY_SERVER_NAME.fullmatch(server):
                details["listenerServer"] = server
        elif cause in ("HTTP/2 listener configuration", "HTTP/3 listener configuration"):
            address = event.get("addr")
            listener = LISTENER_ADDRESS.fullmatch(address) if isinstance(address, str) else None
            if listener and 0 < int(listener[1]) <= 65535:
                details["listenerPort"] = listener[1]
        elif message.startswith("Caddyfile input is not formatted"):
            cause = "Caddyfile format"
        elif message == "setting HTTP/3 Alt-Svc header":
            error = event.get("error")
            if isinstance(error, str) and "no port" in error.lower():
                details["altSvcCause"] = "no-advertised-port"
        elif message == "failed to closed connections after delay":
            delay = event.get("delay")
            if type(delay) is int and 0 <= delay <= 86400:
                details["streamCloseDelaySeconds"] = str(delay)
            error = event.get("error")
            if isinstance(error, str):
                lower = error.lower()
                for marker, label in (
                    ("broken pipe", "broken-pipe"),
                    ("connection reset by peer", "connection-reset"),
                    ("use of closed network connection", "closed-connection"),
                    ("timeout", "timeout"),
                    ("eof", "eof"),
                ):
                    if marker in lower:
                        details["streamCloseError"] = label
                        break
        elif message == "looking up info for HTTP challenge":
            details = acme_lookup_details(event, domain)
        elif message == "HTTP request failed; retrying":
            cause = "certificate authority request retried"
            details = acme_http_retry_details(event)
        elif message == "deactivating authorization":
            cause = "certificate authorization cleanup failed"
            details["caddyCause"] = "certificate-authorization-cleanup-failed"
        elif (logger == "tls" or logger.startswith("tls.")) and message == "will retry":
            renewal = logger == "tls.renew"
            # Its own row: as a "runtime diagnostic" a failed renewal joined a
            # group of thousands of unrelated lines.
            cause = "certificate renewal failed" if renewal else "certificate order failed"
            details["caddyCause"] = (
                "certificate-renewal-retrying" if renewal else "certificate-issuance-retrying"
            )
            details.update(acme_failure_details(event, domain, env))
        elif message in ACME_FAILURE_MESSAGES:
            details.update(acme_failure_details(event, domain, env))
        elif (logger == "tls" or logger.startswith("tls.")) and message == "job failed":
            cause = "certificate job failed"
            details["caddyCause"] = "certificate-job-failed"
            details.update(acme_failure_details(event, domain, env))
        elif message == "aborting with incomplete response":
            error = str(event.get("error", "")).lower()
            detail = next(
                (
                    label
                    for marker, label in (
                        ("broken pipe", "broken pipe"),
                        ("stream closed", "stream closed"),
                        ("stream error:", "stream error"),
                        ("connection reset by peer", "connection reset by peer"),
                        ("context canceled", "context canceled"),
                        ("client disconnected", "client disconnected"),
                        ("timed out", "timeout"),
                        ("timeout", "timeout"),
                        ("eof", "eof"),
                    )
                    if marker in error
                ),
                "unspecified",
            )
            cause = f"incomplete response ({detail})"
            details = incomplete_response_details(event, error)
            request_id = incomplete_response_request_id(event)
            if response_writer_peer_closed(logger, details, error):
                if details.get("edgeHop") == "public-edge":
                    level = "info"
                else:
                    details["downstreamWriterClosed"] = True
            elif response_read_canceled(logger, details, error, request_id):
                if details.get("edgeHop") == "public-edge":
                    level = "info"
                else:
                    details["incomingRequestCanceled"] = True
            if request_id:
                # One report per aborted request: the app joins its own receipt
                # (did the renderer finish the response before the browser left)
                # by this id, and a group of many cannot carry per-request facts.
                details["edgeRequestId"] = request_id
            return level, "Caddy " + cause, details, request_id
        if not cause and logger.startswith("http.log.error"):
            cause, details = caddy_request_error(event, message)
        if not cause and not details and CADDY_LOGGER_NAME.fullmatch(logger):
            # An unrecognised message (prod 12-17 20:28 S2: 3 errors + 18 warns
            # with no detail at all). The logger name is a fixed Caddy module
            # path, never request data, and says which part of Caddy spoke.
            details["caddyLogger"] = logger
            # One row per kind. A shared title once hid a failed certificate
            # renewal among 8,000 lines of an unrelated flood.
            cause = f"message from {logger}"
            if CADDY_CONSTANT_MESSAGE.fullmatch(message):
                cause += ": " + message
        return level, "Caddy " + (cause or "message without a known source"), details, None
    return None


def docker_refusal(lower, dmsg):
    """Why the daemon refused and on which API route, both from fixed vocabularies."""
    found = {}
    route = DOCKER_API_ROUTE.search(dmsg)
    if route:
        found["dockerApi"] = route.group(1)
    reason = next((name for text, name in DOCKER_REASONS if text in lower), None)
    if (
        reason is None
        and found.get("dockerApi") == "get /containers/{name:.*}/top"
        and 'error-response="unexpected pid ' in lower
        and "strconv.atoi:" in lower
        and "invalid syntax" in lower
    ):
        # A multiword ps field before PID shifts the column Docker reads.
        reason = "top-format-invalid-pid"
    if reason:
        found["dockerReason"] = reason
    return found


def operator_query_mistake(line):
    """The kind of mistake in a hand-typed query, or None for any other line."""
    match = PG_LEVEL.match(line)
    if not match or match["app"] != OPERATOR_QUERY_APPLICATION or match["severity"] != "ERROR":
        return None
    sqlstate = match["sqlstate"] or ""
    # Class 42 is a mistake in the query text, except a refused permission.
    if sqlstate.startswith("42") and sqlstate != "42501":
        return OPERATOR_QUERY_MISTAKES.get(sqlstate, "other mistake in the query")
    return OPERATOR_QUERY_MISTAKES.get(sqlstate)


def print_operator_queries(evidence):
    """Mistyped operator queries per day and kind, newest day first."""
    with sqlite3.connect(f"file:{evidence}?mode=ro", uri=True) as db:
        for day, kind, count in db.execute(
            "SELECT day,line,count(*) FROM lines WHERE source=? GROUP BY day,line ORDER BY day DESC,line",
            (OPERATOR_QUERY_SOURCE,),
        ):
            print(day, count, kind)


def runtime_diagnostic(role, line, domain):
    """Return bounded reporting labels. Never forward SQL, request data, or TLS names."""
    receipt = runtime_diagnostic_receipt(role, line, domain)
    return (receipt[0], receipt[1]) if receipt else None


def local_drain_active(cfg):
    return cfg["node"] in reporter.drain_state(cfg).split(",")


def record_log_gap(db, name, start, end, reason):
    day = datetime.datetime.fromtimestamp(end, datetime.UTC).date().isoformat()
    message = f"Known deploy gap for {name}: {reason}"
    db.execute(
        "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
        (day, name, json.dumps({"message": message, "since": start, "until": end})),
    )
    print(message, flush=True)


def deploy_log_gap(name, start, end, error, cfg, before):
    if "no such container" in error.lower():
        return "Docker could not find the app container"
    # Docker failures unrelated to a disappearing container remain errors,
    # even with a drain marker or a recent replacement.
    if error and not REMOVAL_ERROR.search(error):
        return None
    if cfg and local_drain_active(cfg):
        return "local deploy drain is active"
    if before:
        current = snapshot(name)
        if current["status"] == "missing":
            return "the app container disappeared during collection"
        if current["id"] != before["id"]:
            started = datetime.datetime.fromisoformat(current["started"]).timestamp()
            if start <= started < end + 1:
                return "the app container was recreated within the collection window"
    return None


def container_log_lines(text):
    """Iterate captured Docker output without allocating another line array."""
    start = 0
    while start < len(text):
        end = text.find("\n", start)
        if end == -1:
            yield text[start:]
            return
        yield text[start:end]
        start = end + 1


def collect_logs(db, name, start, end, role="app", cfg=None, before=None, *, archive_only=False, peer_env=None):
    # Tail discovery already reads the requested Docker window. Consume
    # that result directly. Applying --until during tail discovery would
    # let entries newer than end fill the tail and hide an incomplete read.
    result, _ = reporter.docker_logs(name, str(start), until=end)
    groups = {}
    public_disconnects = {}
    postgres_samples = {}
    postgres_statements = {}
    docker_errors = []
    # Docker preserves stream order within stdout and stderr separately.
    stdout = (
        line for line in container_log_lines(result.stdout)
        if (
            role in STDOUT_DIAGNOSTIC_ROLES
            or (
                role == "caddy"
                and (
                    any(logger in line for logger in CLIENT_TRANSPORT_LOGGERS)
                    or any(message in line for message in ACME_OUTCOME_MESSAGES)
                )
            )
            or "⚠" in line
            or LEVEL.search(ANSI.sub("", line))
        )
    )
    def lines():
        yield from ((line, False) for line in stdout)
        yield from ((line, True) for line in container_log_lines(result.stderr))

    for line, stderr in lines():
        if LOG_TIMESTAMP.match(line):
            timestamp, _, content = line.rstrip().partition(" ")
            clean_content = ANSI.sub("", content)
            if role == "caddy" and cfg and not archive_only and any(
                logger in clean_content for logger in CLIENT_TRANSPORT_LOGGERS
            ):
                transport = client_transport_archive(clean_content, timestamp)
                if transport:
                    # A page read names no browser request, so its line proves
                    # nothing beyond the id kept in public_disconnects.
                    if transport["logger"] != PAGE_READ_LOGGER:
                        db.execute(
                            "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
                            (timestamp[:10], name, json.dumps(transport)),
                        )
                    proof = public_write_abandoned(transport) or public_read_ended_cleanly(
                        transport
                    )
                    if proof:
                        public_disconnects[proof] = timestamp[:10]
            mistake = operator_query_mistake(clean_content) if role == "postgres" and cfg else None
            if mistake and not archive_only:
                db.execute(
                    "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
                    (timestamp[:10], OPERATOR_QUERY_SOURCE, mistake),
                )
                continue
            receipt = (
                runtime_diagnostic_receipt(role, clean_content, cfg["domain"], peer_env)
                if cfg and not archive_only
                else None
            )
            pg_line = PG_LEVEL.match(clean_content) if role == "postgres" else None
            if pg_line and pg_line["pid"] and pg_line["severity"] == "STATEMENT":
                # PostgreSQL prints STATEMENT as part of the same error with
                # the same server timestamp, SQLSTATE, backend and app prefix.
                # Neither the raw prefix nor statement text leaves this process.
                pg_prefix = clean_content[:pg_line.start("severity")]
                sample = postgres_statements.pop(pg_prefix, None)
                if sample is not None:
                    kind = PG_STATEMENT_KIND.match(pg_line["message"])
                    sample["statementKind"] = kind[1].lower() if kind else "other"
            if receipt:
                level, message, details, request_id = receipt
                if (
                    request_id
                    and level == "info"
                    and details.get("edgeHop") == "public-edge"
                    and message.startswith("Caddy incomplete response (")
                ):
                    # The public hop independently proved either a closed response
                    # writer or a canceled incoming request during an upstream read.
                    public_disconnects[request_id] = timestamp[:10]
                backend_pid = details.pop("postgresBackendPid", None)
                key = (level, message, tuple(sorted(details.items())))
                if backend_pid is not None:
                    # Keep PID and timestamp together. A PID can be reused
                    # and must never split the aggregate PostgreSQL group.
                    samples = postgres_samples.setdefault(key, [])
                    sample = {"backendPid": backend_pid, "at": timestamp}
                    samples.append(sample)
                    # Docker stdout and stderr are read by separate threads.
                    # Keep the latest receipts by log time, regardless of drain order.
                    samples.sort(key=lambda entry: entry["at"].removesuffix("Z"))
                    if len(samples) > reporter.SAMPLE_IDS:
                        samples.pop(0)
                    if (
                        pg_line
                        and (
                            "postgresColumnContext" in details
                            or details.get("postgresDiagnostic") in (
                                "statement-timeout", "lock-timeout", "user-request", "recovery-conflict",
                            )
                        )
                    ):
                        pg_prefix = clean_content[:pg_line.start("severity")]
                        postgres_statements[pg_prefix] = sample
                        if len(postgres_statements) > reporter.SAMPLE_IDS:
                            del postgres_statements[next(iter(postgres_statements))]
                count, first, last, sample_ids, latest_id = groups.get(
                    key, (0, timestamp, timestamp, [], None)
                )
                if (
                    request_id
                    and request_id not in sample_ids
                    and len(sample_ids) < reporter.SAMPLE_IDS
                ):
                    sample_ids.append(request_id)
                groups[key] = (
                    count + 1,
                    min(timestamp, first),
                    max(timestamp, last),
                    sample_ids,
                    request_id if timestamp >= last else latest_id,
                )
            if role == "app":
                db.execute(
                    "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
                    (line[:10], name, line.rstrip()),
                )
        elif stderr and line.strip():
            docker_errors.append(line.rstrip())
    code = result.returncode
    if code:
        error = "\n".join(docker_errors).strip()
        reason = (
            deploy_log_gap(name, start, end, error, cfg, before)
            if code > 0 and role == "app"
            else None
        )
        if not reason:
            raise RuntimeError(
                f"docker logs failed for {name} (exit {code}): {error or 'no Docker stderr'}"
            )
        record_log_gap(db, name, start, end, reason)
    if role == "caddy" and cfg and not archive_only:
        db.execute(
            "CREATE TABLE IF NOT EXISTS public_response_disconnects"
            "(request_id TEXT PRIMARY KEY, day TEXT NOT NULL)"
        )
        db.executemany(
            "INSERT OR IGNORE INTO public_response_disconnects VALUES (?,?)",
            public_disconnects.items(),
        )
        db.execute(
            "CREATE TABLE IF NOT EXISTS pending_relay_disconnects"
            "(request_id TEXT NOT NULL, payload TEXT NOT NULL)"
        )
        # A relay can lose its writer just before the public proxy logs its
        # cancellation. Give the next successful Caddy collection a chance
        # to supply that exact receipt, across collector restarts as well.
        pending_disconnects = db.execute(
            "SELECT pending.rowid, pending.request_id, pending.payload, public.request_id IS NOT NULL"
            " FROM pending_relay_disconnects pending LEFT JOIN public_response_disconnects public"
            " USING (request_id) ORDER BY pending.rowid"
        ).fetchall()
        peer_matches = set()
        if peer_env:
            missing = list(dict.fromkeys(
                request_id for _, request_id, _, local_match in pending_disconnects if not local_match
            ))
            # One batched lookup per sweep. Every unchecked or unmatched
            # relay still reports at its original severity.
            peer_matches = peer_public_disconnect_ids(peer_env, missing[:DISCONNECT_QUERY_LIMIT])
        now = time.time()
        for rowid, request_id, payload, local_match in pending_disconnects:
            report = json.loads(payload)
            metadata = report["metadata"][0]
            if not (local_match or request_id in peer_matches):
                try:
                    last_seen = datetime.datetime.fromisoformat(
                        metadata["lastSeen"].replace("Z", "+00:00")
                    ).timestamp()
                except (KeyError, TypeError, ValueError):
                    last_seen = 0
                if now - last_seen < RELAY_PROOF_WAIT_SECONDS:
                    # The peer may still collect the public receipt.
                    continue
            db.execute("DELETE FROM pending_relay_disconnects WHERE rowid=?", (rowid,))
            if local_match or request_id in peer_matches:
                metadata["hostRuntimeReceipt"]["disconnectProof"] = (
                    "local-public-edge" if local_match else "peer-public-edge"
                )
                archived_level = "info"
            else:
                reporter.store_reports(db, [report])
                archived_level = report["level"]
            db.execute(
                "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
                (
                    metadata["lastSeen"][:10],
                    metadata["container"],
                    json.dumps({"level": archived_level, "message": report["message"], **metadata}),
                ),
            )
    # A single close can yield warnings at the inner hops on either side of
    # a collection boundary. The exact public receipt connects a relay's
    # writer failure or canceled caller to the original client disconnect.
    for (level, message, detail_items), (count, first, last, sample_ids, latest_id) in sorted(
        groups.items(), key=lambda item: item[1][2]
    ):
        details = dict(detail_items)
        request_id = details.get("edgeRequestId")
        relay_disconnect = details.get("downstreamWriterClosed") or details.get(
            "incomingRequestCanceled"
        )
        if level == "info" and details.get("edgeHop") == "public-edge":
            details["disconnectProof"] = "public-edge"
        if relay_disconnect and request_id:
            if db.execute(
                "SELECT 1 FROM public_response_disconnects WHERE request_id=?",
                (request_id,),
            ).fetchone():
                level = "info"
                details["disconnectProof"] = "local-public-edge"
        if (
            peer_env
            and details.get("caddyCause") == "no-challenge-info"
            and details.get("acmeSite") in ACME_SITE_PREFIXES
            and peer_renewed_certificate(
                peer_env, ACME_SITE_PREFIXES[details["acmeSite"]] + cfg["domain"], first, last
            )
        ):
            level = "info"
            details["acmeProof"] = "peer-certificate-issued"
        if details.get("certificateName"):
            details["certificateDaysLeft"] = certificate_days_left(details["certificateName"])
        metadata = {
            "reportedBy": cfg["node"],
            "container": name,
            "occurrences": count,
            "firstSeen": first,
            "lastSeen": last,
        }
        if details:
            metadata["hostRuntimeReceipt"] = details
        postgres_sample = postgres_samples.get((level, message, detail_items))
        if postgres_sample:
            metadata["hostRuntimeReceipt"]["postgresBackendSamples"] = postgres_sample
        if latest_id and "edgeRequestId" not in details:
            metadata.setdefault("hostRuntimeReceipt", {})["latestEdgeRequestId"] = latest_id
        if sample_ids:
            metadata["edgeRequestIds"] = ",".join(sample_ids)
        report = {"level": level, "message": message, "metadata": [metadata]}
        if level != "info" and relay_disconnect and request_id:
            db.execute(
                "INSERT INTO pending_relay_disconnects VALUES (?,?)",
                (request_id, json.dumps(report)),
            )
            continue
        if level != "info":
            reporter.store_reports(db, [report])
        if role != "app":
            db.execute(
                "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
                (
                    last[:10],
                    name,
                    json.dumps({"level": level, "message": message, **metadata}),
                ),
            )


def export_rotated(db, env, day):
    """Recover severity lines from the outgoing containers' combined-stream logs."""
    app = env["HA_APP_CONTAINER"]
    directory = Path(env.get("LOG_ARCHIVE_DIR") or Path(env["HA_APP_DIR"]) / "logs")
    db.execute("CREATE TEMP TABLE exported(line TEXT PRIMARY KEY)")
    db.execute(
        "INSERT OR IGNORE INTO exported SELECT line FROM lines WHERE day=? AND source=?",
        (day, app),
    )
    date_key = day.replace("-", "")
    for path in sorted(directory.glob("app-*.log*")):
        archive = re.fullmatch(r"app-(\d{8})-\d{6}\.log(\.gz)?", path.name)
        if not archive or archive[1] < date_key:
            continue
        opener = gzip.open if archive[2] else open
        with opener(path, "rt", errors="replace") as log:
            for line in log:
                if not line.startswith(day + "T") or not LEVEL.search(
                    ANSI.sub("", line)
                ):
                    continue
                line = line.rstrip()
                if db.execute(
                    "INSERT OR IGNORE INTO exported VALUES(?)", (line,)
                ).rowcount:
                    yield {"source": app, "line": line}
        # A deploy archive spans the lifetime of the outgoing container.
        if archive[1] > date_key:
            break


def monitored_containers(env, cfg):
    """Return ordered (role, container_name, required) tuples for this node."""
    node = cfg.get("node", "")
    candidates = [
        ("app", env["HA_APP_CONTAINER"], True),
        ("postgres", env["HA_LOCAL_PG"], True),
        ("caddy", cfg["caddy"], True),
        (
            "redis",
            env.get("HA_LOCAL_REDIS_CONTAINER") or ("prod-redis" if node == "s1" else ""),
            False,
        ),
        (
            "minio",
            env.get("HA_LOCAL_MINIO_CONTAINER") or ("prod-minio" if node == "s1" else ""),
            False,
        ),
        ("dns-health", env.get("HA_DNS_HEALTH_CONTAINER", "ha-edge-dns-health"), False),
        ("pdns", env.get("HA_PDNS_CONTAINER", "ha-edge-pdns"), False),
        (
            "wg-forward",
            env.get("HA_WG_FORWARD_CONTAINER")
            or ("pg-wg-forward" if node == "s1" else "minio-wg-forward"),
            False,
        ),
        ("wg-keepalive", env.get("HA_WG_KEEPALIVE_CONTAINER", "wg-keepalive"), False),
    ]
    if env.get("HA_EDGE_LABEL_CONTAINER"):
        candidates.append(("edge", env["HA_EDGE_LABEL_CONTAINER"], False))
    seen = set()
    ordered = []
    for role, name, required in candidates:
        if not name or name in seen:
            continue
        seen.add(name)
        ordered.append((role, name, required))
    return ordered


def host_incident_evidence(details):
    # A local pressure signal or a missing peer response identifies a symptom.
    # The collector cannot exclude local causes or observe the provider boundary.
    return {**details, "causeAttribution": "unverified"}


def probe_readiness_fields(values):
    details = {
        target: values[source]
        for source, target in (
            ("readiness", "upstreamReadiness"),
            ("readinessDetail", "upstreamReadinessDetail"),
        )
        if READINESS_TOKEN.fullmatch(values.get(source, ""))
    }
    if PROBE_STARTED.fullmatch(values.get("readinessSampleAt", "")):
        details["readinessSampleAt"] = values["readinessSampleAt"]
    return details


def failover_app_probe_fields(message):
    values = dict(READINESS_KV.findall(message))
    details = probe_readiness_fields(values)
    if PROBE_STARTED.fullmatch(values.get("probeStartedAt", "")):
        details["probeStartedAt"] = values["probeStartedAt"]
    for key, pattern in (("probeStatus", r"(?:000|[1-5]\d{2})"), ("curlExit", r"\d{1,2}")):
        if re.fullmatch(pattern, values.get(key, "")):
            details[key] = int(values[key])
    if values.get("probePhase") in ("connect", "response-headers", "response-transfer", "http", "body-mismatch"):
        details["probePhase"] = values["probePhase"]
    return details


def journal_diagnostic_receipt(entry, app_container):
    """Classify HA host journald entries into bounded, privacy-safe receipts."""
    raw_msg = entry.get("MESSAGE")
    if isinstance(raw_msg, list):
        raw_msg = bytes(raw_msg).decode("utf-8", errors="replace")
    if not isinstance(raw_msg, str) or not raw_msg.strip():
        return None
    msg = raw_msg.strip()
    lower = msg.lower()
    transport = entry.get("_TRANSPORT")
    ident = entry.get("SYSLOG_IDENTIFIER") or ""
    unit = entry.get("UNIT") or entry.get("_SYSTEMD_UNIT") or ""
    readiness_unit = f"ha-app-readiness@{app_container}.service"

    if transport == "kernel":
        if "out of memory: killed process" in lower or "oom-kill:" in lower:
            return (
                "error",
                "Host kernel OOM killer triggered",
                {"haService": "kernel", "kernelEvent": "oom-kill"},
                "kernel",
            )
        return None

    if ident == "ha-rollout":
        blocked = ROLLOUT_HANDOFF_BLOCKED.fullmatch(msg)
        if blocked and blocked[1] != blocked[2]:
            return (
                "error",
                "HA rollout handoff blocked by CPU steal shedding",
                host_incident_evidence({
                    "haService": "ha-rollout",
                    "targetNode": blocked[1],
                    "servingNode": blocked[2],
                }),
                "ha-rollout",
            )
        return None

    if unit == "ha-steal-shed.service" and ident != "systemd":
        # steal-shed.py: one line per switch, vendor from the host's ha.env.
        shed = STEAL_SHED_SWITCH.match(msg)
        if not shed:
            return None
        state, node = shed.group(1), shed.group(2)
        steal = STEAL_SHED_LAST.search(msg)
        details = host_incident_evidence({"haService": "steal-shed", "shedNode": node[:8]})
        if steal:
            details["lastStealPct"] = steal.group(1)
        if state == "ON":
            return (
                "warn",
                "HA steal shed: edge withdrawn from DNS during measured CPU steal",
                details,
                "ha-steal-shed.service",
            )
        if "host CPU steal below" in msg:
            # The controller removed its marker after the measured quiet
            # period. DNS admission still depends on each authority's probe.
            return (
                "info",
                "HA steal shed: DNS withdrawal request cleared after recovery",
                {**details, "shedEnd": "quiet"},
                "ha-steal-shed.service",
            )
        return (
            "warn",
            "HA steal shed: DNS withdrawal marker cleared outside automatic recovery",
            {**details, "shedEnd": "operator" if "removed by an operator" in msg else "unknown"},
            "ha-steal-shed.service",
        )

    if (unit == "ha-failover-watch.service" and ident != "systemd") or ident == "ha-failover":
        if ident == "ha-path-trace" or "[ha-path-trace " in msg:
            return None
        if "app probe ok again" in lower:
            return None
        if "wg link is degraded" in lower:
            return (
                "warn",
                "HA failover watch: WireGuard link degraded",
                host_incident_evidence({
                    "haService": "ha-failover-watch", "failoverEvent": "wg-link-degraded",
                    **failover_app_probe_fields(msg),
                }),
                "ha-failover-watch.service",
            )
        if "app probe paused by host cpu steal" in lower:
            return (
                "warn",
                "HA app readiness: renderer paused by host CPU steal",
                host_incident_evidence({
                    "haService": "ha-failover-watch", "failoverEvent": "app-probe-cpu-steal",
                    **failover_app_probe_fields(msg),
                }),
                "ha-failover-watch.service",
            )
        if "app probe failing" in lower:
            return (
                "error",
                "HA failover watch: app probe failing",
                {
                    "haService": "ha-failover-watch", "failoverEvent": "app-probe-failing",
                    **failover_app_probe_fields(msg),
                },
                "ha-failover-watch.service",
            )
        if "probe over wireguard failed" in lower or "peer probe failed" in lower:
            details = {"haService": "ha-failover-watch", "failoverEvent": "peer-probe-failed"}
            if "role ssh probe over wireguard failed" in lower:
                details["peerProbe"] = "wireguard-role-ssh"
                code = dict(READINESS_KV.findall(msg)).get("peerProbeExit", "")
                if re.fullmatch(r"[0-9]{1,3}", code) and int(code) <= 255:
                    details["peerProbeExit"] = int(code)
            return (
                "warn",
                "HA failover watch: peer probe failed",
                host_incident_evidence(details),
                "ha-failover-watch.service",
            )
        if re.search(r"\bfenc(?:e|ed|ing)\b", lower):
            return (
                "error",
                "HA failover watch: node fenced",
                {"haService": "ha-failover-watch", "failoverEvent": "fenced"},
                "ha-failover-watch.service",
            )
        if re.search(r"\bpromot(?:e|ed|ing)\b", lower):
            return (
                "error",
                "HA failover watch: standby promoted",
                {"haService": "ha-failover-watch", "failoverEvent": "promoted"},
                "ha-failover-watch.service",
            )
        if (
            "not counting towards self-heal" not in lower
            and ("self-heal" in lower or "restarting app" in lower)
        ):
            return (
                "error",
                "HA failover watch: self-heal triggered",
                {
                    "haService": "ha-failover-watch", "failoverEvent": "self-heal",
                    **failover_app_probe_fields(msg),
                },
                "ha-failover-watch.service",
            )

    if unit == readiness_unit:
        # Container recreation during rolling deploys stops the readiness exec
        # with exit 137 / "container ... is not running"; unexpected crashes are
        # reported by Docker container state monitoring.
        if (
            "is not running" in lower
            or "status=137/" in lower
            or "failed with result 'exit-code'" in lower
            or "main process exited" in lower
        ):
            return None
        kv = dict(READINESS_KV.findall(msg))
        probe_fields = {}
        for key in ("dbProbeStartedAt", "rendererProbeStartedAt", "readinessSampleAt"):
            if PROBE_STARTED.fullmatch(kv.get(key, "")):
                probe_fields[key] = kv[key]
        for key in (
            "previousSampleAgeMs", "probeSampleMs", "staleProbeResponses", "rendererMainThreadCpuPct",
            "proxyMainThreadCpuPct", "rendererRunQueueMs", "proxyRunQueueMs",
        ):
            if re.fullmatch(r"\d{1,9}", kv.get(key, "")):
                probe_fields[key] = kv[key]
        if kv.get("rendererProbeBoundary") in ("acquiring-socket", "connect", "response-headers", "http-response"):
            probe_fields["rendererProbeBoundary"] = kv["rendererProbeBoundary"]
        if kv.get("db") == "false":
            details = {"haService": "ha-app-readiness", **probe_fields}
            for key in ("readiness", "dbPath", "dbProbe", "rendererProbe"):
                val = kv.get(key, "")
                if READINESS_TOKEN.fullmatch(val):
                    details[key] = val
            for key in ("dbProbePgTopWait", "dbProbePgOldestApp"):
                val = kv.get(key, "")
                if re.fullmatch(r"[A-Za-z0-9_.-]{1,48}", val):
                    details[key] = val
            for key in (
                "dbProbeMs",
                "dbProbeConnectMs",
                "dbProbeQueryMs",
                "dbProbeHostCpuStealPct",
                "dbProbeIoSomeMs",
                "dbProbeIoFullMs",
                "dbProbeMemSomeMs",
                "dbProbeMemFullMs",
                "dbProbeAllocStalls",
                "dbProbePgActive",
                "dbProbePgWaiting",
                "dbProbePgMaxQueryMs",
                "rendererProbeMs",
                "rendererCpuPct",
                "hostCpuStealPct",
            ):
                if re.fullmatch(r"\d{1,9}", kv.get(key, "")):
                    details[key] = kv[key]
            return ("error", "HA app readiness: database unavailable", details, readiness_unit)
        if kv.get("app") == "unavailable":
            readiness = kv.get("readiness", "")
            details = {"haService": "ha-app-readiness", **probe_fields}
            for src, dst in (
                ("readiness", "readiness"),
                ("rendererProbe", "rendererProbe"),
                ("dbPath", "dbPath"),
                # Busy renderer (~100) vs one waiting on I/O (~0) during a
                # miss without host steal; numbers stay out of fingerprints.
                ("rendererProbeMs", "rendererProbeMs"),
                ("hostCpuStealPct", "hostCpuStealPct"),
                ("rendererCpuPct", "rendererCpuPct"),
            ):
                val = kv.get(src, "")
                if READINESS_TOKEN.fullmatch(val):
                    details[dst] = val
            if readiness == "v1-renderer-cpu-steal":
                return (
                    "warn",
                    "HA app readiness: renderer paused by host CPU steal",
                    host_incident_evidence(details),
                    readiness_unit,
                )
            return ("error", "HA app readiness: renderer unavailable", details, readiness_unit)
        return None

    if unit == "ha-edge-smoke.service" or ident == "ha-edge-smoke":
        smoke = SMOKE_LINE.search(msg)
        if smoke:
            rc = int(smoke.group(1))
            try:
                payload = json.loads(smoke.group(2))
            except ValueError:
                payload = {}
            status = str(payload.get("last_status", "")).lower()
            if rc != 0 or status not in ("pass", "held", "skipped"):
                bounded_status = status if READINESS_TOKEN.fullmatch(status) else "unknown"
                return (
                    "error",
                    "HA cross-node edge smoke failed",
                    {
                        "haService": "ha-edge-smoke",
                        "smokeReturnCode": str(rc),
                        "smokeStatus": bounded_status,
                    },
                    "ha-edge-smoke.service",
                )
            return None

    if unit == "docker.service" or ident == "dockerd":
        lvl = DOCKER_LEVEL.search(msg)
        if not lvl:
            return None
        if f"in container {app_container}:" in msg and "is not running" in lower:
            return None
        dmsg_match = DOCKER_MSG.search(msg)
        dmsg = dmsg_match.group(1).lower() if dmsg_match else lower
        if "failed to query external dns server" in dmsg:
            cause = "dns-resolver-timeout" if "i/o timeout" in lower else "dns-resolver-error"
            return (
                "warn",
                "Docker DNS resolver query failed",
                {"haService": "docker", "dockerCause": cause},
                "docker.service",
            )
        if (
            "exec attach failed" in dmsg
            and "/run/docker.sock" in lower
            and ("broken pipe" in lower or "connection reset by peer" in lower)
        ):
            # The attach socket failed while writing output. The daemon's
            # log does not establish who closed it or how the command ended.
            exec_ref = DOCKER_EXEC_REF.search(dmsg)
            return (
                "error",
                "Docker exec output delivery failed",
                {
                    "haService": "docker",
                    "dockerCause": "exec-attach-output-failed",
                    "dockerExecRef": exec_ref.group(1) if exec_ref else None,
                    "dockerExecTerminalState": "unknown",
                },
                "docker.service",
            )
        if "copy stream failed" in dmsg:
            return (
                "warn",
                "Docker log stream copy failed",
                {
                    "haService": "docker",
                    "dockerCause": "copy-stream-failed",
                    **docker_refusal(lower, dmsg),
                },
                "docker.service",
            )
        if "oom" in lower or "out of memory" in lower:
            return (
                "error",
                "Docker daemon OOM error",
                {"haService": "docker", "dockerCause": "oom"},
                "docker.service",
            )
        exec_ref = DOCKER_EXEC_REF.search(dmsg)
        if exec_ref:
            return (
                "error",
                "Docker daemon error",
                {
                    "haService": "docker",
                    "dockerCause": "exec-failed",
                    **docker_refusal(lower, dmsg),
                    "dockerExecRef": exec_ref.group(1),
                    "dockerExecTerminalState": "unknown",
                },
                "docker.service",
            )
        return (
            "error",
            "Docker daemon error",
            {
                "haService": "docker",
                "dockerCause": "daemon-error",
                **docker_refusal(lower, dmsg),
            },
            "docker.service",
        )

    if unit == "ha-edge-503-report.service" and "spool overflow alert delivery failed" in lower:
        return (
            "error",
            "HA edge report spool overflow alert failed",
            {"haService": "ha-edge-503-report"},
            unit,
        )

    if unit in HA_JOURNAL_UNITS:
        failed = SYSTEMD_FAILED_RESULT.search(msg)
        if failed:
            service_label = unit.removesuffix(".service")
            return (
                "error",
                "HA service failed",
                {
                    "haService": service_label,
                    "systemdEvent": "unit-failed",
                    "failureResult": failed.group(1),
                },
                unit,
            )
    return None


READINESS_SHUTDOWN_WINDOW_US = 3_000_000
# Probe outcomes of a renderer that is shutting down: it answers 503 while
# draining, then closes its sockets. A slow (deadline) probe is a busy
# renderer, never a stop, and stays reportable.
READINESS_STOPPING_PROBES = ("http-503", "socket-error", "connection-refused")


DOCKER_DNS_CLIENT = re.compile(r'\bclient-addr="([^"]{1,80})"')
DOCKER_DNS_SERVER = re.compile(r'\bdns-server="([^"]{1,80})"')
DOCKER_DNS_QUESTION = re.compile(r'\bquestion="([^"]{1,300})"')
HOST_RESOLV_CONFS = ("/run/systemd/resolve/resolv.conf", "/etc/resolv.conf")


def docker_dns_upstreams():
    """Upstream servers dockerd's embedded resolver forwards to, in order."""
    for path in HOST_RESOLV_CONFS:
        try:
            with open(path, encoding="utf-8") as handle:
                servers = [
                    line.split()[1]
                    for line in handle
                    if line.startswith("nameserver") and len(line.split()) > 1
                ]
        except OSError:
            continue
        if servers:
            return servers
    return []


def docker_dns_upstream_count():
    servers = docker_dns_upstreams()
    return len(servers) if servers else None


DNS_DEAD_DOMAIN_STATUSES = frozenset(("SERVFAIL", "NXDOMAIN"))
DNS_RECHECK_LIMIT = 3


def docker_dns_question_parts(question):
    """(name, type) from dockerd's question=";example.com.\tIN\t MX"."""
    parts = [part for part in re.split(r"\\t|\s+", question.lstrip(";")) if part]
    if len(parts) < 3 or parts[-2] != "IN":
        return None
    return parts[0], parts[-1]


def dns_domain_is_dead(name, qtype, servers, run=subprocess.run):
    """True when every upstream answers SERVFAIL or NXDOMAIN for the query.

    A domain whose own nameservers are dead or missing fails at every
    recursive resolver; dockerd then logs an upstream timeout although the
    upstreams work. The monitor uses dig's default five-second query budget:
    capture showed four SERVFAIL replies after Docker's four-second deadline,
    which the former three-second recheck missed. A timeout or an answer on
    recheck keeps the row: then the upstream path itself is in question.
    """
    if not servers:
        return False
    for server in servers:
        try:
            out = run(
                ["dig", "-r", "+tries=1", f"@{server}", name, qtype],
                capture_output=True,
                text=True,
                timeout=8,
            ).stdout
        except (OSError, subprocess.SubprocessError):
            return False
        status = re.search(r"status: ([A-Z]+)", out or "")
        if not status or status.group(1) not in DNS_DEAD_DOMAIN_STATUSES:
            return False
    return True


def docker_dns_failed_upstreams(raw):
    """Distinct upstreams that failed per (client socket, question).

    dockerd logs "failed to query external DNS server" once per upstream it
    tried and moves on to the next one; the container's lookup failed only
    when every configured upstream failed for the same query (prod
    2026-12-18 23:30:34 S1: one 1.1.1.1 timeout, no app-side DNS error).
    """
    failed = {}
    for line in raw.decode("utf-8", errors="replace").splitlines():
        try:
            entry = json.loads(line)
        except ValueError:
            continue
        if not isinstance(entry, dict):
            continue
        message = entry.get("MESSAGE")
        if not isinstance(message, str) or "failed to query external DNS server" not in message:
            continue
        client = DOCKER_DNS_CLIENT.search(message)
        server = DOCKER_DNS_SERVER.search(message)
        question = DOCKER_DNS_QUESTION.search(message)
        if client and server and question:
            failed.setdefault((client.group(1), question.group(1)), set()).add(server.group(1))
    return failed


def docker_dns_query_key(entry):
    message = entry.get("MESSAGE")
    if not isinstance(message, str):
        return None
    client = DOCKER_DNS_CLIENT.search(message)
    question = DOCKER_DNS_QUESTION.search(message)
    return (client.group(1), question.group(1)) if client and question else None


def readiness_shutdown_exits(raw, readiness_unit):
    """Microsecond timestamps of the readiness exec being killed (exit 137)."""
    exits = []
    for line in raw.decode("utf-8", errors="replace").splitlines():
        try:
            entry = json.loads(line)
        except ValueError:
            continue
        if not isinstance(entry, dict):
            continue
        message = entry.get("MESSAGE")
        if (
            isinstance(message, str)
            and "status=137/" in message
            and (entry.get("_SYSTEMD_UNIT") == "init.scope" or entry.get("UNIT") == readiness_unit)
        ):
            try:
                exits.append(int(entry["__REALTIME_TIMESTAMP"]))
            except (KeyError, TypeError, ValueError):
                continue
    return exits


def shutdown_exit_follows(exits, raw_ts):
    try:
        ts_us = int(raw_ts)
    except (TypeError, ValueError):
        return False
    return any(0 <= exit_us - ts_us <= READINESS_SHUTDOWN_WINDOW_US for exit_us in exits)


def docker_exec_exit_codes(start, end):
    # Read only terminal event fields. Other Docker event data can contain
    # command arguments and container labels.
    raw = command(
        "docker", "events", "--since", str(start), "--until", str(end),
        "--filter", "type=container", "--filter", "event=exec_die",
        "--format", "{{.Actor.Attributes.execID}} {{.Actor.Attributes.exitCode}}",
    )
    exits = {}
    for line in raw.splitlines():
        match = DOCKER_EXEC_EXIT.fullmatch(line)
        if match:
            exits[match[1].decode("ascii")] = int(match[2])
    return exits


def collect_journald(db, private, env, cfg, start, end):
    """Collect HA systemd unit and kernel OOM diagnostics from host journald."""
    app_container = env["HA_APP_CONTAINER"]
    units = [*HA_JOURNAL_UNITS, f"ha-app-readiness@{app_container}.service"]
    base = [
        "journalctl",
        "--output=json",
        "--no-pager",
        f"--since=@{start}",
        f"--until=@{end}",
    ]
    unit_args = [*base]
    for unit in units:
        unit_args.extend(["-u", unit])
    chunks = [command(*unit_args), command(*base, "-k"), command(*base, "-t", "ha-rollout")]
    raw = b"\n".join(chunk for chunk in chunks if chunk)
    if not raw:
        return
    start_us = start * 1_000_000
    end_us = end * 1_000_000
    groups = {}
    shutdown_exits = readiness_shutdown_exits(raw, f"ha-app-readiness@{app_container}.service")
    dns_failures = docker_dns_failed_upstreams(raw)
    dns_upstreams = docker_dns_upstream_count() if dns_failures else None
    dns_reported = set()
    dns_rechecked = {}
    exec_exits = None
    exec_lookup_failed = False
    for line in raw.decode("utf-8", errors="replace").splitlines():
        if not line.strip():
            continue
        try:
            entry = json.loads(line)
        except ValueError:
            continue
        if not isinstance(entry, dict):
            continue
        raw_ts = entry.get("__REALTIME_TIMESTAMP")
        if raw_ts is not None:
            try:
                ts_us = int(raw_ts)
            except (TypeError, ValueError):
                continue
            if ts_us <= start_us or ts_us > end_us:
                continue
            timestamp = reporter.iso(ts_us / 1_000_000)
        else:
            timestamp = reporter.iso(end)
        receipt = journal_diagnostic_receipt(entry, app_container)
        if not receipt:
            continue
        level, message, details, source_unit = receipt
        exec_ref = details.get("dockerExecRef")
        if exec_ref and len(exec_ref) == 64:
            if exec_exits is None:
                try:
                    exec_exits = docker_exec_exit_codes(start, end)
                except subprocess.SubprocessError:
                    exec_lookup_failed = True
                    exec_exits = {}
            if exec_ref in exec_exits:
                details["dockerExecTerminalState"] = "exit-event"
                details["dockerExecExitCode"] = exec_exits[exec_ref]
            elif exec_lookup_failed:
                details["dockerExecEventLookup"] = "failed"
        if (
            message == "HA app readiness: renderer unavailable"
            and details.get("rendererProbe") in READINESS_STOPPING_PROBES
            and shutdown_exit_follows(shutdown_exits, raw_ts)
        ):
            # The app answered 503 or dropped the probe's socket while it was
            # being stopped for a deploy swap: the readiness exec died with
            # status 137 a moment later (prod 2026-12-15 04:29:13 http-503,
            # 2026-12-19 16:03:32 S2 socket-error, both old containers in a
            # swap). The edge routed to the peer; no user saw it. A crash is
            # still reported by the container state monitor (`die` event).
            continue
        if message == "Docker DNS resolver query failed":
            query = docker_dns_query_key(entry)
            parts = docker_dns_question_parts(query[1]) if query else None
            if parts and parts[1] == "MX":
                # MX lookups come from the app's signup address check, i.e. a
                # domain a visitor typed. A dead domain is that visitor's
                # input, not our resolver path; one dig per upstream proves it.
                if parts not in dns_rechecked and len(dns_rechecked) < DNS_RECHECK_LIMIT:
                    dns_rechecked[parts] = dns_domain_is_dead(
                        parts[0], parts[1], docker_dns_upstreams()
                    )
                if dns_rechecked.get(parts):
                    print(
                        f"docker dns: {parts[1]} {parts[0]} fails on every upstream "
                        "(SERVFAIL/NXDOMAIN): the domain's own DNS, not reported",
                        flush=True,
                    )
                    continue
            failed = len(dns_failures.get(query, ())) if query else 0
            if query and dns_upstreams and failed >= dns_upstreams:
                # Every upstream failed this query: the container's lookup
                # got no answer. One row per query, not per upstream.
                if query in dns_reported:
                    continue
                dns_reported.add(query)
                level = "error"
                message = "Docker DNS resolver: every upstream failed a query"
                details = {**details, "dnsUpstreams": str(dns_upstreams)}
            else:
                # Fewer failed upstreams than configured: dockerd moved on to
                # the next one. Unparsable lines stay "unknown".
                details = {
                    **details,
                    "dnsOutcome": "next-upstream-tried" if query and dns_upstreams else "unknown",
                    "dnsUpstreams": str(dns_upstreams or "unknown"),
                }
        key = (level, message, source_unit, tuple(sorted(details.items())))
        count, first, last = groups.get(key, (0, timestamp, timestamp))
        groups[key] = (count + 1, min(timestamp, first), max(timestamp, last))
    for (level, message, source_unit, detail_items), (count, first, last) in sorted(
        groups.items(), key=lambda item: item[1][2]
    ):
        metadata = {
            "reportedBy": cfg["node"],
            "unit": source_unit,
            "occurrences": count,
            "firstSeen": first,
            "lastSeen": last,
        }
        if detail_items:
            metadata["hostRuntimeReceipt"] = dict(detail_items)
        if level != "info":
            reporter.store_reports(
                db,
                [{"level": level, "message": message, "metadata": [metadata]}],
            )
        private.execute(
            "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
            (
                last[:10],
                source_unit,
                json.dumps({"level": level, "message": message, **metadata}),
            ),
        )


# A rolling release drains each node for up to two hours.
RELEASE_LIST_GRACE = 6 * 3600


def read_or_failure(read):
    """What a check read, or why it could not: the failed command and its exit."""
    try:
        return read(), None
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as err:
        reason = type(err).__name__
        if isinstance(err, (subprocess.CalledProcessError, subprocess.TimeoutExpired)):
            # The first words name the command; later ones can hold values.
            reason += ": " + " ".join(map(str, err.cmd[:2]))
        if isinstance(err, subprocess.CalledProcessError):
            reason += f" exit {err.returncode}"
        return None, reason


def standing_checks(env, cfg, db, incident, now):
    """States that no log line announces, each reported once per day."""

    def certificates():
        live = json.loads(
            command(
                "docker", "exec", cfg["caddy"],
                "wget", "-qO-", "http://127.0.0.1:2019/config/",
            )
        )
        states = certificate_states(live, cfg)
        return states, overdue_certificates(states)

    # Apart: a release list that cannot be read must not hide a certificate
    # that was not renewed, nor the other way round.
    difference, release_failure = read_or_failure(lambda: release_difference(env, cfg))
    read, certificate_failure = read_or_failure(certificates)
    states, overdue = read or ({}, None)
    failure = {
        name: reason
        for name, reason in (
            ("releaseFiles", release_failure), ("certificates", certificate_failure),
        )
        if reason
    }
    if newly_standing(db, "standing_check_failure", failure, now):
        incident("HA edge release and certificate check failed", failure)
    # A check that found nothing and a check that never looked must not look
    # alike: keep what was read, and print it whenever it changes.
    receipt = {
        "certificates": {
            name: state if isinstance(state, str) else f"{state[0]} of {state[1]} days left"
            for name, state in states.items()
        }
        if certificate_failure is None
        else f"not read ({certificate_failure})",
        "releaseFiles": f"not read ({release_failure})"
        if release_failure
        else "no list from a release yet"
        if difference is None
        else difference or "all as in the live release",
    }
    if reporter.load_setting(db, "standing_check_receipt", None) != receipt:
        print("Edge check:", json.dumps(receipt), flush=True)
        reporter.save_setting(db, "standing_check_receipt", receipt)
    if release_failure is None:
        report_release_difference(difference or {}, db, incident, now)
    if certificate_failure is None:
        report_overdue_certificates(overdue, db, incident, now)


def report_release_difference(difference, db, incident, now):
    if "listOfAnotherRelease" in difference:
        since = reporter.load_setting(db, "release_list_since", None) or now
        reporter.save_setting(db, "release_list_since", since)
        if now - since < RELEASE_LIST_GRACE:
            difference = None
    else:
        reporter.save_setting(db, "release_list_since", None)
    if difference is not None and newly_standing(db, "release_difference", difference, now):
        incident("HA edge files differ from the live release", difference, "warn")


def report_overdue_certificates(overdue, db, incident, now):
    # One unreadable moment is Caddy restarting, two in a row are not.
    unread = sorted(name for name, state in overdue.items() if state == "unknown")
    unread_before = reporter.load_setting(db, "certificates_unread", None) or []
    reporter.save_setting(db, "certificates_unread", unread)
    standing = {
        name: state
        for name, state in overdue.items()
        if name not in unread or name in unread_before
    }
    if newly_standing(db, "overdue_certificates", standing, now):
        incident("HA edge certificate was not renewed in time", {"certificates": standing})


def monitor(env, cfg, db, private, start, end, replacement):
    def incident(message, data, level="error"):
        reporter.store_reports(
            db,
            [
                {
                    "level": level,
                    "message": message,
                    "metadata": [{"reportedBy": cfg["node"], **data}],
                }
            ],
        )

    roster = monitored_containers(env, cfg)
    events = container_events([name for _, name, _ in roster], start, end)
    present_for_logs = []
    for role, name, required in roster:
        new = snapshot(name)
        old = reporter.load_setting(db, "container:" + name, None)
        if not required and old is None and new["status"] == "missing":
            continue
        # Docker clears OOMKilled after a successful automatic restart.
        failures = container_failures(
            events[name],
            name == env["HA_APP_CONTAINER"],
        )
        if (
            name == env["HA_APP_CONTAINER"]
            and new["status"] == "missing"
            and not failures
            and local_drain_active(cfg)
        ):
            continue  # Keep the prior state to check the replacement receipt.
        day = datetime.datetime.fromtimestamp(end, datetime.UTC).date().isoformat()
        if (
            name == env["HA_APP_CONTAINER"]
            and not failures
            and clean_replacement(old, new, replacement)
        ):
            private.execute(
                "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
                (
                    day,
                    name,
                    json.dumps(
                        {
                            "message": "App replacement passed the deployment canary",
                            "previous": old,
                            "current": new,
                        }
                    ),
                ),
            )
        elif name != env["HA_APP_CONTAINER"] and (
            clean_restart(old, new, failures)
            or clean_helper_replacement(old, new, events[name], failures)
        ):
            # Kept as archive evidence, not an incident: nothing failed.
            private.execute(
                "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
                (
                    day,
                    name,
                    json.dumps(
                        {
                            "message": "Helper container restarted cleanly",
                            "previous": old,
                            "current": new,
                        }
                    ),
                ),
            )
        elif changed(old, new) or failures:
            if new["status"] != "missing":
                tail = subprocess.run(
                    ["docker", "logs", "--tail", "20", "--timestamps", name],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.PIPE,
                    timeout=10,
                )
                for line in tail.stderr.decode(errors="replace").splitlines():
                    private.execute(
                        "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
                        (day, name, line),
                    )
            incident(
                "HA container state changed",
                {
                    "container": name,
                    "previous": old,
                    "current": new,
                    "exitEvents": failures,
                    "stderrArchiveDay": day,
                },
            )
        reporter.save_setting(db, "container:" + name, new)
        present_for_logs.append((role, name))
    if routing_install_running(env):
        print("Edge routing install in progress; drift check deferred", flush=True)
    else:
        # A Docker deadline means the inspection was incomplete. Let the
        # collector report it and retry the window without replacing the baseline.
        try:
            problem = drift(env, cfg)
        except (
            OSError,
            ValueError,
            KeyError,
            StopIteration,
            subprocess.CalledProcessError,
        ) as err:
            failure = type(err).__name__
            if reporter.load_setting(db, "config_inspection_failure", None) != failure:
                incident("HA edge configuration inspection failed", {"failure": failure})
            reporter.save_setting(db, "config_inspection_failure", failure)
        else:
            if problem and reporter.load_setting(db, "config_drift", None) != problem:
                incident("HA edge configuration drift", {"detail": problem})
            reporter.save_setting(db, "config_drift", problem)
            if reporter.load_setting(db, "config_inspection_failure", None):
                reporter.save_setting(db, "config_inspection_failure", None)
        standing_checks(env, cfg, db, incident, end)
    for role, name in present_for_logs:
        if role in ("edge", "wg-keepalive"):
            continue
        current = snapshot(name)
        if current["status"] != "missing":
            collect_logs(private, name, start, end, role, cfg, current, peer_env=env)
        elif role == "app":
            record_log_gap(private, name, start, end, "app container is missing")
    collect_journald(db, private, env, cfg, start, end)


def main():
    os.umask(0o077)
    env = reporter.load_env()
    cfg = reporter.settings(env)
    if sys.argv[1:] == ["--check-drift"]:
        problem = drift(env, cfg)
        print(problem or "Running configuration matches disk")
        return int(bool(problem))
    path = Path(cfg["state"]).with_suffix(".sqlite3")
    if sys.argv[1:] == ["--public-disconnect-ids"]:
        return export_public_disconnect_ids(
            path, sys.stdin.read(DISCONNECT_QUERY_BYTES + 1),
        )
    directory = Path(cfg["archive"])
    directory.mkdir(parents=True, exist_ok=True)
    path.parent.mkdir(parents=True, exist_ok=True)
    evidence = directory / "host-evidence.sqlite3"
    if sys.argv[1:] == ["--operator-queries"]:
        print_operator_queries(evidence)
        return 0
    if len(sys.argv) == 3 and sys.argv[1] == "--export":
        day = datetime.date.fromisoformat(sys.argv[2]).isoformat()
        until = int(
            datetime.datetime.combine(
                datetime.date.fromisoformat(day) + datetime.timedelta(days=1),
                datetime.time(),
                datetime.UTC,
            ).timestamp()
        )
        with sqlite3.connect(f"file:{path}?mode=ro", uri=True) as queue:
            if reporter.load_setting(queue, "monitor_since", 0) < until:
                sys.exit("Host has not collected through the end of that UTC day")
        with sqlite3.connect(f"file:{evidence}?mode=ro", uri=True) as db:
            for source, line in db.execute(
                "SELECT source,line FROM lines WHERE day=? ORDER BY rowid", (day,)
            ):
                print(json.dumps({"source": source, "line": line}))
            for record in export_rotated(db, env, day):
                print(json.dumps(record))
        edge = directory / f"{reporter.ARCHIVE_PREFIX}{day}.jsonl"
        if edge.is_file():
            with edge.open() as f:
                for line in f:
                    if 500 <= json.loads(line).get("status", 0) < 600:
                        print(json.dumps({"source": "edge", "line": line.rstrip()}))
        return 0
    deploy_logs = Path(env.get("LOG_ARCHIVE_DIR") or Path(env["HA_APP_DIR"]) / "logs")
    deploy_logs.mkdir(parents=True, exist_ok=True)
    with (deploy_logs / ".app-replacement").open("a+") as receipt, ExitStack() as stack:
        # A deploy holds the lock from before recreation through its canary.
        # Leave the collection cursor untouched while that outcome is pending.
        try:
            fcntl.flock(receipt, fcntl.LOCK_SH | fcntl.LOCK_NB)
        except BlockingIOError:
            print(
                "Known deploy gap: app replacement canary pending; collection deferred",
                flush=True,
            )
            return 0
        receipt.seek(0)
        replacement = receipt.readline(256).split()
        db = stack.enter_context(reporter.locked_spool(path))
        stack.enter_context(db)
        db.execute("ATTACH DATABASE ? AS archive", (str(evidence),))
        db.execute(
            "CREATE TABLE IF NOT EXISTS archive.lines(day TEXT,source TEXT,line TEXT)"
        )
        db.execute("CREATE INDEX IF NOT EXISTS archive.lines_by_day ON lines(day)")
        # Complete seconds only so successive inclusive Docker windows never overlap.
        end = int(time.time()) - 1
        yesterday = datetime.datetime.now(datetime.UTC).date() - datetime.timedelta(
            days=1
        )
        first = int(
            datetime.datetime.combine(
                yesterday, datetime.time(), datetime.UTC
            ).timestamp()
        )
        start = reporter.load_setting(db, "monitor_since", first)
        if start >= end:
            return 0
        try:
            if not reporter.load_setting(db, "monitor_since", None):
                # Archive historical stdout before establishing the container baseline.
                app = env["HA_APP_CONTAINER"]
                current = snapshot(app)
                if current["status"] != "missing":
                    collect_logs(
                        db, app, start, end - 60, cfg=cfg, before=current, archive_only=True
                    )
                else:
                    record_log_gap(db, app, start, end - 60, "app container is missing")
                start = end - 60
            monitor(env, cfg, db, db, start, end, replacement)
        except subprocess.TimeoutExpired as err:
            # Retry the whole window. Roll back incomplete archive and spool
            # writes so a retry cannot re-emit the same container events.
            db.rollback()
            command_line = " ".join(str(part) for part in err.cmd)
            reporter.store_reports(
                db,
                [
                    {
                        "level": "error",
                        "message": "Host evidence: Docker CLI unresponsive",
                        "metadata": [
                            {
                                "reportedBy": cfg["node"],
                                "command": command_line[:200],
                                "timeoutSeconds": err.timeout,
                                "window": [start, end],
                            }
                        ],
                    }
                ],
            )
            print(f"Docker CLI unresponsive ({command_line[:80]}); window retried next run", flush=True)
            return 0
        reporter.save_setting(db, "monitor_since", end)
        cutoff = (
            datetime.datetime.now(datetime.UTC).date() - datetime.timedelta(days=30)
        ).isoformat()
        db.execute("DELETE FROM archive.lines WHERE day<?", (cutoff,))
        if db.execute(
            "SELECT 1 FROM sqlite_schema WHERE name='public_response_disconnects'"
        ).fetchone():
            db.execute("DELETE FROM public_response_disconnects WHERE day<?", (cutoff,))
    return 0


if __name__ == "__main__":
    sys.exit(main())
