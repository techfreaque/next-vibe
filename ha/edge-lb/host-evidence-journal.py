"""Classify systemd, kernel and Docker daemon evidence."""
import json
import re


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
                "HA steal shed: edge requested DNS withdrawal during measured CPU steal",
                {**details, "shedAction": "withdrawal-requested"},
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
                details = {
                    "haService": "ha-edge-smoke",
                    "smokeReturnCode": str(rc),
                    "smokeStatus": status if READINESS_TOKEN.fullmatch(status) else "unknown",
                }
                kind = str(payload.get("failure_kind", ""))
                if READINESS_TOKEN.fullmatch(kind):
                    details["smokeFailureKind"] = kind
                return (
                    "error",
                    "HA cross-node edge smoke failed",
                    details,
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
