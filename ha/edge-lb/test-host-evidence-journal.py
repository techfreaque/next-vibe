#!/usr/bin/env python3
from contextlib import closing
import importlib.util
import json
from pathlib import Path
import sqlite3
import subprocess
import time
from types import SimpleNamespace
import unittest
from unittest.mock import MagicMock, patch


def load(name):
    spec = importlib.util.spec_from_file_location(
        name, Path(__file__).with_name(name + ".py")
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


edge = load("edge-503-report")
host = load("host-evidence")


class JournalEvidence(unittest.TestCase):
    def test_journal_probe_history_preserves_the_failed_boundary(self):
        samples = (
            (
                "ha-app-readiness@next-vibe-app.service",
                "db=false app=ready readiness=v1-db-unavailable dbPath=remote "
                "dbProbe=connect-timeout dbProbeConnectMs=1220 dbProbeIoFullMs=170",
                {"dbPath": "remote", "dbProbe": "connect-timeout",
                 "dbProbeConnectMs": "1220", "dbProbeIoFullMs": "170"},
            ),
            (
                "ha-app-readiness@next-vibe-app.service",
                "db=true app=unavailable rendererProbe=deadline "
                "rendererProbeBoundary=response-headers rendererProbeMs=855 hostCpuStealPct=5",
                {"rendererProbe": "deadline", "rendererProbeBoundary": "response-headers",
                 "rendererProbeMs": "855", "hostCpuStealPct": "5"},
            ),
            (
                "ha-failover-watch.service",
                "app probe failing while its database answers: "
                "probeStartedAt=2026-12-26T13:34:58.000Z curlExit=28 probePhase=response-transfer",
                {"failoverEvent": "app-probe-failing", "probeStartedAt": "2026-12-26T13:34:58.000Z",
                 "curlExit": 28, "probePhase": "response-transfer"},
            ),
            (
                "ha-failover-watch.service",
                "S2 role SSH probe over WireGuard failed: peerProbeExit=124",
                {"failoverEvent": "peer-probe-failed", "peerProbe": "wireguard-role-ssh",
                 "peerProbeExit": 124, "causeAttribution": "unverified"},
            ),
        )
        for unit, line, expected in samples:
            with self.subTest(unit=unit, line=line):
                level, message, receipt, _ = host.journal_evidence.journal_diagnostic_receipt(
                    {"_SYSTEMD_UNIT": unit, "MESSAGE": line + " location=https://private.example/path"},
                    "next-vibe-app",
                )
                timestamp = "2026-12-26T13:35:00Z"
                report = edge.report_with_occurrence_evidence({
                    "level": level, "message": message,
                    "metadata": [{"lastSeen": timestamp, "hostRuntimeReceipt": receipt}],
                })
                history = report["metadata"][1]["occurrenceEvidence"]
                self.assertEqual(history["lastSeen"], timestamp)
                for key, value in expected.items():
                    self.assertEqual(history[key], value)
                self.assertNotIn("location", history)

    def test_journal_exec_failures_match_only_exact_terminal_events(self):
        exec_refs = ("a" * 64, "b" * 64, "c" * 64)
        raw = "\n".join(
            json.dumps({
                "_SYSTEMD_UNIT": "docker.service",
                "__REALTIME_TIMESTAMP": str((101 + index) * 1_000_000),
                "MESSAGE": f'level=error msg="Error running exec {ref} in container: '
                           'exec attach failed: write unix /run/docker.sock->@: broken pipe"',
            })
            for index, ref in enumerate(exec_refs)
        ).encode()

        for event_lookup_failed in (False, True):
            with self.subTest(event_lookup_failed=event_lookup_failed):
                def command(*args):
                    if args[0] == "docker":
                        if event_lookup_failed:
                            raise subprocess.CalledProcessError(1, args)
                        return f"{exec_refs[0]} 0\n{exec_refs[1]} 137\n{exec_refs[2][:-1]} 1\n".encode()
                    return raw if "-u" in args else b""

                with closing(sqlite3.connect(":memory:")) as db, patch.object(
                    host, "command", side_effect=command,
                ) as mocked:
                    edge.spool(db)
                    db.execute("CREATE TABLE lines(day,source,line)")
                    host.collect_journald(db, db, {"HA_APP_CONTAINER": "app"}, {"node": "s1"}, 100, 120)
                    reports = [json.loads(row[0]) for row in db.execute("SELECT payload FROM reports ORDER BY id")]

                self.assertEqual(sum(call.args[0] == "docker" for call in mocked.call_args_list), 1)
                self.assertEqual([report["level"] for report in reports], ["error"] * 3)
                receipts = [
                    edge.report_with_occurrence_evidence(report)["metadata"][1]["occurrenceEvidence"]
                    for report in reports
                ]
                self.assertEqual([receipt["dockerExecRef"] for receipt in receipts], list(exec_refs))
                self.assertEqual(
                    [receipt.get("dockerExecExitCode") for receipt in receipts],
                    [None, None, None] if event_lookup_failed else [0, 137, None],
                )
                self.assertEqual(
                    [receipt["dockerExecTerminalState"] for receipt in receipts],
                    ["unknown"] * 3 if event_lookup_failed else ["exit-event", "exit-event", "unknown"],
                )
                if event_lookup_failed:
                    self.assertTrue(all(receipt["dockerExecEventLookup"] == "failed" for receipt in receipts))

    def test_steal_shed_switches_do_not_attribute_cause_to_vendor(self):
        entries = [
            {"_SYSTEMD_UNIT": "ha-steal-shed.service", "SYSLOG_IDENTIFIER": "python3",
             "__REALTIME_TIMESTAMP": str(101 * 1_000_000),
             "MESSAGE": "steal shed started: node=s1 shedding=false vendor=ExampleHost"},
            {"_SYSTEMD_UNIT": "ha-steal-shed.service", "SYSLOG_IDENTIFIER": "python3",
             "__REALTIME_TIMESTAMP": str(102 * 1_000_000),
             "MESSAGE": "steal shed ON: s1 edge asks DNS to drop its address; host CPU steal >= 30% in 8 of 12 samples (last 66%); vendor=ExampleHost"},
            {"_SYSTEMD_UNIT": "ha-steal-shed.service", "SYSLOG_IDENTIFIER": "python3",
             "__REALTIME_TIMESTAMP": str(110 * 1_000_000),
             "MESSAGE": "steal shed OFF: s1 edge back in DNS; host CPU steal below 15% for 900s (last 3%); vendor=ExampleHost"},
            {"_SYSTEMD_UNIT": "ha-steal-shed.service", "SYSLOG_IDENTIFIER": "python3",
             "__REALTIME_TIMESTAMP": str(111 * 1_000_000),
             "MESSAGE": "steal shed OFF: s1 cleared its DNS withdrawal request; host CPU steal below 15% for 900s (last 2%); vendor=ExampleHost"},
            {"_SYSTEMD_UNIT": "ha-steal-shed.service", "SYSLOG_IDENTIFIER": "python3",
             "__REALTIME_TIMESTAMP": str(112 * 1_000_000),
             "MESSAGE": "steal shed OFF: s1 marker removed by an operator; vendor=ExampleHost"},
        ]
        raw = "\n".join(json.dumps(e) for e in entries).encode()
        with closing(sqlite3.connect(":memory:")) as db, patch.object(
            host, "command", side_effect=lambda *args: raw if "-u" in args else b""
        ):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_journald(db, db, {"HA_APP_CONTAINER": "next-vibe-app"}, {"node": "s1"}, 100, 120)
            reports = [json.loads(r[0]) for r in db.execute("SELECT payload FROM reports ORDER BY id").fetchall()]
            archived = [json.loads(r[0]) for r in db.execute("SELECT line FROM lines ORDER BY rowid")]
        self.assertEqual(
            [(r["level"], r["message"]) for r in reports],
            [
                ("warn", "HA steal shed: edge requested DNS withdrawal during measured CPU steal"),
                ("warn", "HA steal shed: DNS withdrawal marker cleared outside automatic recovery"),
            ],
        )
        on = reports[0]["metadata"][0]["hostRuntimeReceipt"]
        self.assertEqual(on, {
            "haService": "steal-shed", "shedNode": "s1", "lastStealPct": "66",
            "causeAttribution": "unverified", "shedAction": "withdrawal-requested",
        })
        self.assertEqual(reports[1]["metadata"][0]["hostRuntimeReceipt"]["shedEnd"], "operator")
        self.assertEqual(
            [(r["level"], r["hostRuntimeReceipt"]["shedEnd"]) for r in archived[1:]],
            [("info", "quiet"), ("info", "quiet"), ("warn", "operator")],
        )
        self.assertNotIn("ExampleHost", json.dumps(reports))

    def test_rollout_handoff_is_collected_from_ssh_scope(self):
        entry = {
            "SYSLOG_IDENTIFIER": "ha-rollout",
            "_SYSTEMD_UNIT": "session-10.scope",
            "__REALTIME_TIMESTAMP": str(102 * 1_000_000),
            "MESSAGE": "handoff blocked: target=s1 serving=s2 reason=cpu-steal-shed",
        }
        with closing(sqlite3.connect(":memory:")) as db, patch.object(
            host, "command", side_effect=lambda *args: (
                json.dumps(entry).encode() if "ha-rollout" in args else b""
            )
        ):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_journald(db, db, {"HA_APP_CONTAINER": "app"}, {"node": "s1"}, 100, 120)
            report, = [json.loads(row[0]) for row in db.execute("SELECT payload FROM reports")]
        self.assertEqual(report["level"], "error")
        self.assertEqual(report["message"], "HA rollout handoff blocked by CPU steal shedding")
        self.assertEqual(report["metadata"][0]["hostRuntimeReceipt"], {
            "haService": "ha-rollout", "targetNode": "s1",
            "servingNode": "s2", "causeAttribution": "unverified",
        })

    def test_docker_dns_row_says_whether_every_upstream_failed_the_query(self):
        def dns_line(ts, port, server, name):
            return {
                "_SYSTEMD_UNIT": "docker.service",
                "SYSLOG_IDENTIFIER": "dockerd",
                "__REALTIME_TIMESTAMP": str(ts * 1_000_000),
                "MESSAGE": (
                    'time="2026-12-18T23:30:34Z" level=error msg="[resolver] failed to query external DNS server" '
                    f'client-addr="udp:203.0.113.7:{port}" dns-server="udp:{server}:53" '
                    f'error="read udp 203.0.113.7:{port}->{server}:53: i/o timeout" question=";{name}.\\tIN\\t AAAA"'
                ),
            }

        entries = [
            # One upstream timed out, dockerd went on to the next: recovered.
            dns_line(101, 46065, "192.0.2.53", "mail.example.com"),
            # All three upstreams failed the same query: the lookup failed.
            dns_line(102, 50000, "192.0.2.53", "mx.example.net"),
            dns_line(103, 50000, "198.51.100.53", "mx.example.net"),
            dns_line(104, 50000, "203.0.113.53", "mx.example.net"),
        ]
        raw = "\n".join(json.dumps(e) for e in entries).encode()
        with closing(sqlite3.connect(":memory:")) as db, patch.object(
            host, "command", side_effect=lambda *args: raw if "-u" in args else b""
        ), patch.object(host, "docker_dns_upstream_count", return_value=3):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_journald(db, db, {"HA_APP_CONTAINER": "next-vibe-app"}, {"node": "s1"}, 100, 120)
            reports = [json.loads(r[0]) for r in db.execute("SELECT payload FROM reports ORDER BY id").fetchall()]
        by_message = {r["message"]: r for r in reports}
        self.assertEqual(len(reports), 2)
        recovered = by_message["Docker DNS resolver query failed"]
        self.assertEqual(recovered["level"], "warn")
        receipt = recovered["metadata"][0]["hostRuntimeReceipt"]
        self.assertEqual(receipt["dnsOutcome"], "next-upstream-tried")
        self.assertEqual(receipt["dnsUpstreams"], "3")
        failed = by_message["Docker DNS resolver: every upstream failed a query"]
        self.assertEqual(failed["level"], "error")
        self.assertEqual(failed["metadata"][0]["occurrences"], 1)
        serialized = json.dumps(reports)
        for private in ("203.0.113.7", "example.com", "example.net", "192.0.2.53"):
            self.assertNotIn(private, serialized)

    def test_docker_dns_timeout_for_a_dead_domain_is_not_reported(self):
        def dns_line(ts, port, name, qtype):
            return {
                "_SYSTEMD_UNIT": "docker.service",
                "SYSLOG_IDENTIFIER": "dockerd",
                "__REALTIME_TIMESTAMP": str(ts * 1_000_000),
                "MESSAGE": (
                    'time="2026-12-20T01:43:20Z" level=error msg="[resolver] failed to query external DNS server" '
                    f'client-addr="udp:203.0.113.7:{port}" dns-server="udp:192.0.2.53:53" '
                    f'error="read udp 203.0.113.7:{port}->192.0.2.53:53: i/o timeout" question=";{name}.\\tIN\\t {qtype}"'
                ),
            }

        self.assertEqual(
            host.docker_dns_question_parts(";dead.example.\\tIN\\t MX"), ("dead.example.", "MX")
        )
        entries = [
            dns_line(101, 40000, "dead.example", "MX"),
            dns_line(102, 40001, "alive.example", "MX"),
            dns_line(103, 40002, "dead.example", "A"),
        ]
        raw = "\n".join(json.dumps(e) for e in entries).encode()
        checked = []

        def dead(name, qtype, servers, run=None):
            checked.append((name, qtype))
            return name == "dead.example."

        with closing(sqlite3.connect(":memory:")) as db, patch.object(
            host, "command", side_effect=lambda *args: raw if "-u" in args else b""
        ), patch.object(host, "docker_dns_upstream_count", return_value=3), patch.object(
            host, "dns_domain_is_dead", side_effect=dead
        ):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_journald(db, db, {"HA_APP_CONTAINER": "next-vibe-app"}, {"node": "s1"}, 100, 120)
            reports = [json.loads(r[0]) for r in db.execute("SELECT payload FROM reports ORDER BY id").fetchall()]
        # Every record type is rechecked; only the live domain stays.
        self.assertEqual(
            checked, [("dead.example.", "MX"), ("alive.example.", "MX"), ("dead.example.", "A")]
        )
        self.assertEqual(sum(r["metadata"][0]["occurrences"] for r in reports), 1)

    def test_failover_app_probe_receipts_keep_the_watchdog_severity(self):
        prefix = "2026-12-21T15:39:04Z [ha-failover s1] "
        for line, level, event in (
            ("app probe failing while its database answers", "error", "app-probe-failing"),
            ("app probe failing but its database does not answer a real query", "error", "app-probe-failing"),
            ("app probe failing after promotion", "error", "app-probe-failing"),
            ("app probe failing but the WG link is degraded", "warn", "wg-link-degraded"),
            ("SELF-HEAL: application restart", "error", "self-heal"),
        ):
            with self.subTest(line=line):
                entry = {
                    "_SYSTEMD_UNIT": "ha-failover-watch.service",
                    "SYSLOG_IDENTIFIER": "ha-failover",
                    "MESSAGE": prefix + line + ": probeStartedAt=2026-12-21T15:39:02.213Z "
                    "curlExit=0 probeStatus=503 probePhase=http readiness=v1-renderer-cpu-steal "
                    "readinessDetail=renderer-deadline location=https://private.example/path",
                }
                actual_level, _, details, _ = host.journal_evidence.journal_diagnostic_receipt(entry, "next-vibe-app")
                self.assertEqual(actual_level, level)
                self.assertEqual(details["failoverEvent"], event)
                self.assertEqual(details["probeStartedAt"], "2026-12-21T15:39:02.213Z")
                self.assertEqual(details["curlExit"], 0)
                self.assertEqual(details["probeStatus"], 503)
                self.assertEqual(details["probePhase"], "http")
                self.assertEqual(details["upstreamReadiness"], "v1-renderer-cpu-steal")
                self.assertEqual(details["upstreamReadinessDetail"], "renderer-deadline")
                self.assertNotIn("location", details)

        steal_entry = {
            "_SYSTEMD_UNIT": "ha-failover-watch.service",
            "SYSLOG_IDENTIFIER": "ha-failover",
            "MESSAGE": prefix + "app probe paused by host CPU steal: not counting towards self-heal: "
            "probeStartedAt=2026-12-22T21:15:02.899Z curlExit=0 probeStatus=503 probePhase=http "
            "readiness=v1-renderer-cpu-steal readinessDetail=renderer-deadline-cpu-steal-66pct-923ms",
        }
        actual_level, actual_msg, details, unit = host.journal_evidence.journal_diagnostic_receipt(steal_entry, "next-vibe-app")
        self.assertEqual(actual_level, "warn")
        self.assertEqual(actual_msg, "HA app readiness: renderer paused by host CPU steal")
        self.assertEqual(unit, "ha-failover-watch.service")
        self.assertEqual(details["failoverEvent"], "app-probe-cpu-steal")
        self.assertEqual(details["upstreamReadiness"], "v1-renderer-cpu-steal")
        self.assertEqual(details["upstreamReadinessDetail"], "renderer-deadline-cpu-steal-66pct-923ms")

    def test_readiness_receipt_keeps_db_timing_with_a_healthy_renderer(self):
        entry = {
            "_SYSTEMD_UNIT": "ha-app-readiness@next-vibe-app.service",
            "MESSAGE": "2026-12-21T01:06:48.348Z db=false app=ready readiness=v1-db-unavailable "
            "rendererProbe=http-200 dbPath=local dbProbe=query-timeout dbProbeMs=5350 rendererProbeMs=226 "
            "dbProbeStartedAt=2026-12-21T01:06:42.998Z dbProbeConnectMs=2 dbProbeQueryMs=5348 "
            "dbProbeHostCpuStealPct=63 hostCpuStealPct=unmeasured "
            "previousSampleAgeMs=6050 probeSampleMs=5350 staleProbeResponses=3",
        }
        level, message, details, _ = host.journal_evidence.journal_diagnostic_receipt(entry, "next-vibe-app")
        self.assertEqual((level, message), ("error", "HA app readiness: database unavailable"))
        self.assertEqual(details, {
            "haService": "ha-app-readiness",
            "readiness": "v1-db-unavailable",
            "dbPath": "local",
            "dbProbe": "query-timeout",
            "rendererProbe": "http-200",
            "dbProbeMs": "5350",
            "rendererProbeMs": "226",
            "dbProbeStartedAt": "2026-12-21T01:06:42.998Z",
            "dbProbeConnectMs": "2",
            "dbProbeQueryMs": "5348",
            "dbProbeHostCpuStealPct": "63",
            "previousSampleAgeMs": "6050",
            "probeSampleMs": "5350",
            "staleProbeResponses": "3",
        })

    def test_readiness_receipt_keeps_db_pressure_and_pg_activity_diagnostics(self):
        entry = {
            "_SYSTEMD_UNIT": "ha-app-readiness@next-vibe-app.service",
            "MESSAGE": "2026-12-21T01:06:48.348Z db=false app=ready readiness=v1-db-unavailable "
            "rendererProbe=http-200 dbPath=local dbProbe=query-timeout dbProbeMs=5350 rendererProbeMs=226 "
            "dbProbeStartedAt=2026-12-21T01:06:42.998Z dbProbeConnectMs=2 dbProbeQueryMs=5348 "
            "dbProbeHostCpuStealPct=11 dbProbeIoSomeMs=420 dbProbeIoFullMs=180 "
            "dbProbeMemSomeMs=95 dbProbeMemFullMs=45 dbProbeAllocStalls=17 "
            "dbProbePgActive=6 dbProbePgWaiting=3 dbProbePgMaxQueryMs=4740 "
            "dbProbePgTopWait=LWLock-BufferMapping dbProbePgOldestApp=vibe-app hostCpuStealPct=unmeasured",
        }
        level, message, details, _ = host.journal_evidence.journal_diagnostic_receipt(entry, "next-vibe-app")
        self.assertEqual((level, message), ("error", "HA app readiness: database unavailable"))
        self.assertEqual(details["dbProbeIoSomeMs"], "420")
        self.assertEqual(details["dbProbeIoFullMs"], "180")
        self.assertEqual(details["dbProbeMemSomeMs"], "95")
        self.assertEqual(details["dbProbeMemFullMs"], "45")
        self.assertEqual(details["dbProbeAllocStalls"], "17")
        self.assertEqual(details["dbProbePgActive"], "6")
        self.assertEqual(details["dbProbePgWaiting"], "3")
        self.assertEqual(details["dbProbePgMaxQueryMs"], "4740")
        self.assertEqual(details["dbProbePgTopWait"], "LWLock-BufferMapping")
        self.assertEqual(details["dbProbePgOldestApp"], "vibe-app")

    def test_readiness_receipt_keeps_renderer_deadline_boundary(self):
        entry = {
            "_SYSTEMD_UNIT": "ha-app-readiness@next-vibe-app.service",
            "MESSAGE": "2026-12-21T12:24:08.251Z db=true app=unavailable "
            "readiness=v1-renderer-unavailable rendererProbe=deadline dbPath=local "
            "rendererProbeStartedAt=2026-12-21T12:24:07.400Z rendererProbeBoundary=response-headers "
            "rendererProbeMs=851 hostCpuStealPct=10 rendererCpuPct=176 "
            "rendererMainThreadCpuPct=14 proxyMainThreadCpuPct=8 "
            "rendererRunQueueMs=300 proxyRunQueueMs=40",
        }
        level, message, details, _ = host.journal_evidence.journal_diagnostic_receipt(entry, "next-vibe-app")
        self.assertEqual((level, message), ("error", "HA app readiness: renderer unavailable"))
        self.assertEqual(details["rendererProbeStartedAt"], "2026-12-21T12:24:07.400Z")
        self.assertEqual(details["rendererProbeBoundary"], "response-headers")
        self.assertEqual(details["rendererCpuPct"], "176")
        self.assertEqual(details["rendererMainThreadCpuPct"], "14")
        self.assertEqual(details["proxyMainThreadCpuPct"], "8")
        self.assertEqual(details["rendererRunQueueMs"], "300")
        self.assertEqual(details["proxyRunQueueMs"], "40")

    def test_journald_collection_reports_ha_services_docker_and_kernel_oom_with_window_bounds(self):
        entries = [
            # At exact start boundary -> excluded so adjacent windows never double-count
            {
                "_SYSTEMD_UNIT": "ha-failover-watch.service",
                "SYSLOG_IDENTIFIER": "ha-failover",
                "__REALTIME_TIMESTAMP": str(100 * 1_000_000),
                "MESSAGE": "2026-12-13T10:58:55Z [ha-failover s1] app probe failing while its database answers",
            },
            # Real failover watch alerts
            {
                "_SYSTEMD_UNIT": "ha-failover-watch.service",
                "SYSLOG_IDENTIFIER": "ha-failover",
                "__REALTIME_TIMESTAMP": str(101 * 1_000_000),
                "MESSAGE": "2026-12-13T10:58:55Z [ha-failover s2] app probe failing but the WG link is degraded (70% loss on full-size pings to 192.0.2.1): not counting towards self-heal",
            },
            {
                "_SYSTEMD_UNIT": "ha-failover-watch.service",
                "SYSLOG_IDENTIFIER": "ha-failover",
                "__REALTIME_TIMESTAMP": str(102 * 1_000_000),
                "MESSAGE": "2026-12-13T10:59:11Z [ha-failover s1] path trace started in background: S2 role SSH probe over WireGuard failed",
            },
            # Ignored recovery, raw path-trace MTR output, and systemd unit
            # lifecycle messages (whose unit Description mentions "fencing")
            {
                "_SYSTEMD_UNIT": "ha-failover-watch.service",
                "SYSLOG_IDENTIFIER": "systemd",
                "__REALTIME_TIMESTAMP": str(102 * 1_000_000 + 500_000),
                "MESSAGE": "Started ha-failover-watch.service - HA watchdog (peer health, fencing, auto failover, alerts).",
            },
            {
                "_SYSTEMD_UNIT": "ha-failover-watch.service",
                "SYSLOG_IDENTIFIER": "ha-failover",
                "__REALTIME_TIMESTAMP": str(103 * 1_000_000),
                "MESSAGE": "2026-12-13T10:59:12Z [ha-failover s1] app probe ok again after 17s",
            },
            {
                "_SYSTEMD_UNIT": "ha-failover-watch.service",
                "SYSLOG_IDENTIFIER": "ha-path-trace",
                "__REALTIME_TIMESTAMP": str(104 * 1_000_000),
                "MESSAGE": "[ha-path-trace s1->s2 105911-1] wg-udp51820-v4: 198.51.100.20 50.0% loss",
            },
            # Readiness unavailable (steal vs stall) + ignored deploy startup
            {
                "_SYSTEMD_UNIT": "ha-app-readiness@next-vibe-app.service",
                "__REALTIME_TIMESTAMP": str(105 * 1_000_000),
                "MESSAGE": "2026-12-14T05:25:03.259Z db=true app=unavailable readiness=v1-renderer-cpu-steal rendererProbe=deadline dbPath=local dbProbe=ready dbProbeMs=121 rendererProbeMs=916 hostCpuStealPct=81",
            },
            {
                "_SYSTEMD_UNIT": "ha-app-readiness@next-vibe-app.service",
                "__REALTIME_TIMESTAMP": str(106 * 1_000_000),
                "MESSAGE": "2026-12-14T07:23:57.194Z db=true app=unavailable readiness=v1-renderer-unavailable rendererProbe=deadline dbPath=local dbProbe=ready dbProbeMs=4 rendererProbeMs=852 hostCpuStealPct=9 rendererCpuPct=97",
            },
            {
                "_SYSTEMD_UNIT": "ha-app-readiness@next-vibe-app.service",
                "__REALTIME_TIMESTAMP": str(107 * 1_000_000),
                "MESSAGE": "2026-12-14T07:23:07.960Z db=true app=not-listening readiness=v1-renderer-not-listening rendererProbe=connection-refused dbPath=local",
            },
            # Smoke pass (ignored) vs fail (error)
            {
                "_SYSTEMD_UNIT": "ha-edge-smoke.service",
                "SYSLOG_IDENTIFIER": "ha-edge-smoke",
                "__REALTIME_TIMESTAMP": str(108 * 1_000_000),
                "MESSAGE": '2026-12-14T07:34:23Z [ha-edge-smoke s1->s2] rc=0 result={"last_status": "pass"}',
            },
            {
                "_SYSTEMD_UNIT": "ha-edge-smoke.service",
                "SYSLOG_IDENTIFIER": "ha-edge-smoke",
                "__REALTIME_TIMESTAMP": str(109 * 1_000_000),
                "MESSAGE": '2026-12-14T07:49:23Z [ha-edge-smoke s1->s2] rc=1 result={"last_status": "fail", "last_summary": "secret url", "failure_kind": "http-503-script"}',
            },
            # The full error lines stay in the server's own journal.
            {
                "_SYSTEMD_UNIT": "ha-edge-smoke.service",
                "SYSLOG_IDENTIFIER": "ha-edge-smoke",
                "__REALTIME_TIMESTAMP": str(109 * 1_000_000),
                "MESSAGE": "edge-smoke-failure: /en-US/models http 503 script https://private-host/x.js: error timeout",
            },
            # Dockerd DNS timeout (warn, hostname stripped) vs expected deploy exec error (ignored)
            {
                "_SYSTEMD_UNIT": "docker.service",
                "SYSLOG_IDENTIFIER": "dockerd",
                "__REALTIME_TIMESTAMP": str(110 * 1_000_000),
                "MESSAGE": 'time="2026-12-14T05:51:26Z" level=error msg="[resolver] failed to query external DNS server" error="read udp 127.0.0.1:50->127.0.0.53:53: i/o timeout" question=";private-host.\\tIN\\t A"',
            },
            {
                "_SYSTEMD_UNIT": "docker.service",
                "SYSLOG_IDENTIFIER": "dockerd",
                "__REALTIME_TIMESTAMP": str(111 * 1_000_000),
                "MESSAGE": 'time="2026-12-14T07:23:06Z" level=error msg="Error setting up exec command in container next-vibe-app: container abc is not running"',
            },
            # Systemd unit failure + Kernel OOM
            {
                "_SYSTEMD_UNIT": "init.scope",
                "UNIT": "ha-dns-publish.service",
                "__REALTIME_TIMESTAMP": str(112 * 1_000_000),
                "MESSAGE": "ha-dns-publish.service: Failed with result 'exit-code'.",
            },
            {
                "_TRANSPORT": "kernel",
                "__REALTIME_TIMESTAMP": str(113 * 1_000_000),
                "MESSAGE": "Out of memory: Killed process 12345 (bun) total-vm:8000000kB",
            },
            # Old container answering 503 while it is stopped for a swap (the
            # readiness exec dies with 137 right after): expected, not reported.
            {
                "_SYSTEMD_UNIT": "ha-app-readiness@next-vibe-app.service",
                "__REALTIME_TIMESTAMP": str(114 * 1_000_000),
                "MESSAGE": "2026-12-15T04:29:13.744Z db=true app=unavailable readiness=v1-renderer-unavailable rendererProbe=http-503 dbPath=local dbProbe=ready dbProbeMs=1 rendererProbeMs=1 hostCpuStealPct=0",
            },
            {
                "_SYSTEMD_UNIT": "init.scope",
                "UNIT": "ha-app-readiness@next-vibe-app.service",
                "__REALTIME_TIMESTAMP": str(114 * 1_000_000 + 200_000),
                "MESSAGE": "ha-app-readiness@next-vibe-app.service: Main process exited, code=exited, status=137/n/a",
            },
            # The stopping container can also drop the probe's socket before
            # the exec dies (prod 2026-12-19 16:03:32 S2): not reported either.
            {
                "_SYSTEMD_UNIT": "ha-app-readiness@next-vibe-app.service",
                "__REALTIME_TIMESTAMP": str(119 * 1_000_000 + 500_000),
                "MESSAGE": "2026-12-19T16:03:32.795Z db=true app=unavailable readiness=v1-renderer-unavailable rendererProbe=socket-error dbPath=remote dbProbe=ready dbProbeMs=14 rendererProbeMs=18 hostCpuStealPct=0 rendererCpuPct=56",
            },
            {
                "_SYSTEMD_UNIT": "init.scope",
                "UNIT": "ha-app-readiness@next-vibe-app.service",
                "__REALTIME_TIMESTAMP": str(119 * 1_000_000 + 502_000),
                "MESSAGE": "ha-app-readiness@next-vibe-app.service: Main process exited, code=exited, status=137/n/a",
            },
            # The same 503 with no swap after it stays an error.
            {
                "_SYSTEMD_UNIT": "ha-app-readiness@next-vibe-app.service",
                "__REALTIME_TIMESTAMP": str(116 * 1_000_000),
                "MESSAGE": "2026-12-15T05:00:00.000Z db=true app=unavailable readiness=v1-renderer-unavailable rendererProbe=http-503 dbPath=local dbProbe=ready dbProbeMs=1 rendererProbeMs=1 hostCpuStealPct=0",
            },
        ]
        unit_raw = "\n".join(
            json.dumps(e) for e in entries if e.get("_TRANSPORT") != "kernel"
        ).encode()
        kernel_raw = "\n".join(
            json.dumps(e) for e in entries if e.get("_TRANSPORT") == "kernel"
        ).encode()
        with closing(sqlite3.connect(":memory:")) as db, patch.object(
            host,
            "command",
            side_effect=lambda *args: kernel_raw if "-k" in args else unit_raw if "-u" in args else b"",
        ):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_journald(
                db,
                db,
                {"HA_APP_CONTAINER": "next-vibe-app"},
                {"node": "s1"},
                100,
                120,
            )
            reports = [json.loads(r[0]) for r in db.execute("SELECT payload FROM reports ORDER BY id").fetchall()]
            archived = db.execute("SELECT source,line FROM lines ORDER BY rowid").fetchall()
        messages = [(r["level"], r["message"]) for r in reports]
        self.assertEqual(
            messages,
            [
                ("warn", "HA failover watch: WireGuard link degraded"),
                ("warn", "HA failover watch: peer probe failed"),
                ("warn", "HA app readiness: renderer paused by host CPU steal"),
                ("error", "HA app readiness: renderer unavailable"),
                ("error", "HA cross-node edge smoke failed"),
                ("warn", "Docker DNS resolver query failed"),
                ("error", "HA service failed"),
                ("error", "Host kernel OOM killer triggered"),
                ("error", "HA app readiness: renderer unavailable"),
            ],
        )
        self.assertEqual(len(archived), len(reports))
        renderer_miss = reports[3]
        self.assertIn('"rendererCpuPct": "97"', json.dumps(renderer_miss))
        self.assertIn('"hostCpuStealPct": "9"', json.dumps(renderer_miss))
        serialized = json.dumps(reports)
        self.assertIn('"smokeFailureKind": "http-503-script"', serialized)
        for private in ("192.0.2.1", "198.51.100.20", "private-host", "secret url", "12345"):
            self.assertNotIn(private, serialized)


if __name__ == "__main__":
    unittest.main(verbosity=2)
