#!/usr/bin/env python3
from contextlib import closing
import fcntl
import importlib.util
import io
import gzip
import json
import multiprocessing
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import tempfile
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


def mock_container_logs(proc):
    return patch.object(
        host.reporter, "docker_logs",
        return_value=(
            subprocess.CompletedProcess(
                [], proc.wait(), proc.stdout.getvalue(), proc.stderr.getvalue(),
            ),
            [],
        ),
    )


class Evidence(unittest.TestCase):
    def test_log_window_is_read_from_the_end_and_never_cut(self):
        def docker(entries_in_window):
            calls = []

            def run(command, **_kwargs):
                tail = int(command[command.index("--tail") + 1]) if "--tail" in command else entries_in_window
                calls.append(tail)
                return MagicMock(returncode=0, stdout="{}\n" * min(tail, entries_in_window), stderr="")

            return calls, run

        for window, expected_calls, expected_tail in (
            (300, [20_000], ["--tail", "20000"]),
            (15_000, [20_000, 160_000], ["--tail", "160000"]),
            (900_000, [20_000, 160_000, 1_280_000, 900_000], []),
        ):
            calls, run = docker(window)
            with patch.object(edge.subprocess, "run", side_effect=run):
                result, tail = edge.docker_logs("caddy", "1")
            self.assertEqual(calls, expected_calls)
            self.assertEqual(tail, expected_tail)
            self.assertEqual(result.stdout.count("\n"), window)

        gone = MagicMock(returncode=1, stdout="", stderr="No such container")
        with patch.object(edge.subprocess, "run", return_value=gone) as run:
            self.assertEqual(edge.docker_logs("caddy", "1")[0].returncode, 1)
            run.assert_called_once()

    def test_host_consumes_the_bounded_timestamped_window_in_one_read(self):
        log = "1970-01-01T00:01:39.999999999Z WARN fixture renderer stall\n"
        later = "1970-01-01T00:01:40.000000001Z WARN belongs to next window\n"
        result = subprocess.CompletedProcess([], 0, log + later, "")
        with closing(sqlite3.connect(":memory:")) as db, patch.object(
            host.reporter.subprocess, "run", return_value=result,
        ) as run:
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_logs(db, "app", 50, 100)
            self.assertEqual(
                db.execute("SELECT line FROM lines").fetchall(), [(log.rstrip(),)],
            )
        run.assert_called_once()
        self.assertEqual(
            run.call_args.args[0],
            ["docker", "logs", "--since", "50", "--timestamps", "--tail", "20000", "app"],
        )

    def test_acme_outcomes_are_archived_without_challenge_secrets(self):
        challenge = {
            "logger": "tls.issuance.acme",
            "identifier": "www.example.test",
            "level": "info",
            "msg": "served key authentication",
            "challenge": "http-01",
            "distributed": False,
            "remote": "192.0.2.3",
            "uri": "/.well-known/acme-challenge/sensitive-token",
        }
        events = [
            challenge,
            {**challenge, "challenge": "tls-alpn-01"},
            {**challenge, "identifier": "other.example"},
            {**challenge, "logger": "tls.issuance.acme.acme_client",
             "msg": "authorization finalized", "authz_status": "valid"},
            {**challenge, "level": "warn", "msg": "looking up info for HTTP challenge",
             "error": "no information found to solve challenge for identifier: www.example.test"},
            {**challenge, "logger": "tls.issuance.acme.acme_client", "msg": "trying to solve challenge",
             "challenge_type": "http-01"},
        ]
        stdout = "\n".join(f"2026-12-26T11:00:0{index}Z " + json.dumps(event)
                           for index, event in enumerate(events))
        proc = MagicMock(stdout=io.StringIO(stdout), stderr=io.StringIO(), **{"wait.return_value": 0})
        with closing(sqlite3.connect(":memory:")) as db, mock_container_logs(proc):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_logs(db, "caddy", 1, 2, "caddy", {"node": "s1", "domain": "example.test"})
            reports = [json.loads(row[0]) for row in db.execute("SELECT payload FROM reports")]
            archive = [json.loads(row[0]) for row in db.execute("SELECT line FROM lines ORDER BY rowid")]
        self.assertEqual([entry["message"] for entry in archive], [
            "Caddy served HTTP-01 challenge response",
            "Caddy certificate authorization finalized",
            "Caddy HTTP challenge lookup",
            "Caddy started an HTTP-01 certificate challenge",
        ])
        self.assertEqual([entry["hostRuntimeReceipt"] for entry in archive], [
            {"acmeSite": "www", "acmeChallenge": "http-01", "acmeDistributed": False},
            {"acmeSite": "www", "acmeAuthorization": "valid"},
            {"acmeSite": "www", "caddyCause": "no-challenge-info", "acmeToken": "not-issuer-format"},
            {"acmeSite": "www", "acmeChallenge": "http-01"},
        ])
        self.assertEqual([report["level"] for report in reports], ["warn"])
        for secret in ("sensitive-token", "192.0.2.3", "www.example.test"):
            self.assertNotIn(secret, json.dumps([reports, archive]))

    def test_a_challenge_lookup_says_who_asked_without_token_or_address(self):
        token = "LoqXcYV8q5ONbJQxbmR7SCTNo3tiAXDfowyjxAjEuX0"
        lookup = {"logger": "http", "level": "warn", "msg": "looking up info for HTTP challenge",
                  "remote_addr": "192.0.2.3:4711", "error": "no information found to solve challenge"}
        for identifier, uri, agent, expected in (
            ("www.example.test", f"/.well-known/acme-challenge/{token}",
             "Mozilla/5.0 (compatible; Let's Encrypt validation server; +https://www.letsencrypt.org)",
             {"acmeSite": "www", "acmeToken": "issuer-format", "acmeCaller": "names-itself-letsencrypt"}),
            ("example.test", "/.well-known/acme-challenge/wp-login.php?x=1", "scanner",
             {"acmeSite": "apex", "acmeToken": "not-issuer-format", "acmeCaller": "other"}),
        ):
            with self.subTest(identifier=identifier):
                receipt = host.runtime_diagnostic_receipt(
                    "caddy", json.dumps({**lookup, "identifier": identifier, "uri": uri, "user_agent": agent}),
                    "example.test")
                self.assertEqual(receipt, ("warn", "Caddy HTTP challenge lookup",
                                           {"caddyCause": "no-challenge-info", **expected}, None))
                for secret in (token, "192.0.2.3", "wp-login"):
                    self.assertNotIn(secret, json.dumps(receipt))

    def test_a_challenge_for_the_peers_certificate_is_no_fault(self):
        lookup = {"logger": "http", "level": "warn", "identifier": "www.example.test",
                  "msg": "looking up info for HTTP challenge",
                  "error": "no information found to solve challenge for identifier: www.example.test"}
        for issued, level in (
            ("Dec 27 23:33:35 2026 GMT", "info"),
            # Prod 2026-12-28 08:02: the peer's order failed, it still served its old one.
            ("Oct 29 08:01:59 2026 GMT", "warn"),
            (None, "warn"),
        ):
            proc = MagicMock(stdout=io.StringIO("2026-12-28T00:32:03.976790708Z " + json.dumps(lookup)),
                             stderr=io.StringIO(), **{"wait.return_value": 0})
            tls = MagicMock()
            tls.wrap_socket.return_value.__enter__.return_value.getpeercert.return_value = {"notBefore": issued}
            with (
                self.subTest(issued=issued), closing(sqlite3.connect(":memory:")) as db, mock_container_logs(proc),
                patch.object(host.ssl, "create_default_context", return_value=tls),
                patch.object(host.socket, "create_connection", return_value=MagicMock(),
                             **({} if issued else {"side_effect": OSError("unreachable")})) as connect,
            ):
                edge.spool(db)
                db.execute("CREATE TABLE lines(day,source,line)")
                host.collect_logs(db, "caddy", 1, 2, "caddy", {"node": "s2", "domain": "example.test"},
                                  peer_env={"HA_PEER_WG": "192.0.2.1"})
                [archived] = [json.loads(row[0]) for row in db.execute("SELECT line FROM lines")]
                reports = db.execute("SELECT count(*) FROM reports").fetchone()[0]
                self.assertEqual((archived["level"], reports), (level, 0 if level == "info" else 1))
                self.assertEqual(connect.call_args.args[0], ("192.0.2.1", 443))
                self.assertEqual(tls.wrap_socket.call_args.kwargs if issued else {},
                                 {"server_hostname": "www.example.test"} if issued else {})

    def test_a_failed_renewal_names_the_certificate_the_reason_and_the_days_left(self):
        # Prod 2026-12-28 08:02: the peer answered 404 for a token this box ordered.
        token = "LoqXcYV8q5ONbJQxbmR7SCTNo3tiAXDfowyjxAjEuX0"
        detail = ("During secondary validation: 192.0.2.2: Invalid response from "
                  f"http://example.test/.well-known/acme-challenge/{token}: 404")
        problem = {"type": "urn:ietf:params:acme:error:unauthorized", "title": "", "detail": detail}
        failed = "HTTP 403 urn:ietf:params:acme:error:unauthorized - " + detail
        ca = "https://acme-v02.api.letsencrypt.org/directory"
        lines = [
            {"logger": "http.acme_client", "msg": "challenge failed", "identifier": "example.test", "problem": problem},
            {"logger": "http.acme_client", "msg": "validating authorization", "identifier": "example.test",
             "problem": problem, "order": "https://acme-v02.api.letsencrypt.org/acme/order/1/2", "attempt": 1},
            {"logger": "tls.renew", "msg": "could not get certificate from issuer", "identifier": "example.test",
             "issuer": "acme-v02.api.letsencrypt.org-directory", "error": failed},
            {"logger": "tls.renew", "msg": "will retry", "attempt": 1, "retrying_in": 60, "error":
             f"[example.test] Renew: [example.test] solving challenge: authorization failed: {failed} (ca={ca})"},
        ]
        proc = MagicMock(stdout=io.StringIO("\n".join(
            f"2026-12-28T08:02:0{index}Z " + json.dumps({"level": "error", **line})
            for index, line in enumerate(lines))), stderr=io.StringIO(), **{"wait.return_value": 0})
        with (closing(sqlite3.connect(":memory:")) as db, mock_container_logs(proc),
              patch.object(host, "certificate_days_left", return_value="29") as days):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_logs(db, "caddy", 1, 2, "caddy", {"node": "s1", "domain": "example.test"},
                              peer_env={"HA_SELF_PUBLIC": "192.0.2.1", "HA_PEER_PUBLIC": "192.0.2.2"})
            reports = [json.loads(row[0]) for row in db.execute("SELECT payload FROM reports ORDER BY rowid")]
            archive = [json.loads(row[0]) for row in db.execute("SELECT line FROM lines ORDER BY rowid")]
        self.assertEqual([(row["level"], row["message"]) for row in archive], [
            ("error", "Caddy certificate challenge failed"),
            ("error", "Caddy certificate authorization failed"),
            ("error", "Caddy certificate issuance failed"),
            ("error", "Caddy certificate renewal failed"),
        ])
        self.assertEqual(len(reports), 4)
        self.assertEqual({call.args for call in days.call_args_list}, {("example.test",)})
        for row in archive:
            receipt = row["hostRuntimeReceipt"]
            self.assertEqual(
                [receipt.get(key) for key in ("certificateName", "certificateDaysLeft", "acmeError",
                                              "acmeValidation", "acmeAnswerStatus", "acmeAnsweredBy")],
                ["example.test", "29", "unauthorized", "secondary", "404", "peer-node"])
        self.assertEqual(
            [archive[3]["hostRuntimeReceipt"].get(key) for key in
             ("acmeAuthority", "acmeHttpStatus", "acmeAttempt", "acmeRetryInSeconds")],
            ["production", "403", "1", "60"])
        for secret in (token, "192.0.2."):
            self.assertNotIn(secret, json.dumps([reports, archive]))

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
                level, message, receipt, _ = host.journal_diagnostic_receipt(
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

    def test_delivery_preserves_allowlisted_evidence_from_each_report_window(self):
        windows = [
            {"lastSeen": "2026-12-26T13:35:45Z", "reason": "renderer-deadline"},
            {"lastSeen": "2026-12-26T13:36:45Z", "reason": "renderer-socket-error"},
        ]
        sent = []

        def request(cfg, peer, path, body, cookie):
            sent.append(json.loads(body))
            return 200, {}

        with patch.object(edge, "request", side_effect=request):
            for window in windows:
                report = {
                    "message": "Caddy health or drain check returned HTTP 503",
                    "level": "error",
                    "metadata": [{
                        "lastSeen": window["lastSeen"],
                        "occurrences": 2,
                        "reportedBy": "s1",
                        "hostRuntimeReceipt": {
                            "upstreamReadinessDetail": window["reason"],
                            "requestClass": "rsc-navigation",
                            "targetClass": "app-origin",
                            "durationBucket": "over-500ms",
                            "notInHistory": "full diagnostic",
                        },
                    }],
                }
                self.assertTrue(edge.deliver({}, report, {"local": "lead_id=fixture"}, set()))
                self.assertEqual(len(report["metadata"]), 1)

        self.assertEqual([report["metadata"][1]["occurrenceEvidence"] for report in sent], [
            {
                "lastSeen": window["lastSeen"],
                "occurrences": 2,
                "reportedBy": "s1",
                "upstreamReadinessDetail": window["reason"],
                "requestClass": "rsc-navigation",
                "targetClass": "app-origin",
                "durationBucket": "over-500ms",
            }
            for window in windows
        ])

    def test_drift_check_defers_only_while_a_routing_install_holds_its_lock(self):
        with tempfile.TemporaryDirectory() as tmp:
            env = {"HA_ROUTING_INSTALL_LOCK": str(Path(tmp) / "routing.lock")}
            self.assertFalse(host.routing_install_running(env))
            with open(env["HA_ROUTING_INSTALL_LOCK"], "w") as lock:
                self.assertFalse(host.routing_install_running(env))
                fcntl.flock(lock, fcntl.LOCK_EX)
                self.assertTrue(host.routing_install_running(env))
                fcntl.flock(lock, fcntl.LOCK_UN)
                self.assertFalse(host.routing_install_running(env))

    def test_peer_export_returns_only_requested_committed_disconnect_ids(self):
        known = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
        absent = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "host.sqlite3"
            with closing(sqlite3.connect(path)) as db:
                db.execute(
                    "CREATE TABLE public_response_disconnects(request_id TEXT PRIMARY KEY, day TEXT)"
                )
                db.execute("INSERT INTO public_response_disconnects VALUES (?,?)", (known, "2026-12-17"))
                with patch("builtins.print") as output:
                    self.assertEqual(host.export_public_disconnect_ids(path, known), 0)
                    output.assert_not_called()
                    db.commit()
                    self.assertEqual(host.export_public_disconnect_ids(path, f"{known}\n{absent}\n"), 0)
                    output.assert_called_once_with(known)
                self.assertEqual(host.export_public_disconnect_ids(path, f"{known}\ninvalid"), 2)
                self.assertEqual(host.export_public_disconnect_ids(path, (known + "\n") * 201), 2)

    def test_a_write_the_other_origin_took_still_reports_the_refusing_origin(self):
        write = {
            "logger": edge.API_WRITE_LOGGER, "ts": 1765639800, "edge": "s1", "status": 200,
            "edge_phase": "local-first-selection", "edge_method": "POST",
            "edge_path": "/api/en-US/leads/events", "edge_request_outcome": "",
        }
        refused = {
            "edge_dispatch_refused_by": "127.0.0.1:19381",
            "edge_dispatch_readiness": "v1-admission-unnamed",
            "edge_dispatch_readiness_detail": "foreign-listener-status-503",
        }
        events = [
            write,
            {**write, **refused},
            {**write, **refused, "edge_dispatch_readiness": "v1-drained", "edge_dispatch_readiness_detail": ""},
            # Both origins refused: the failure log owns this request.
            {**write, **refused, "status": 503, "edge_request_outcome": "pre-dispatch"},
        ]
        proc = MagicMock(returncode=0, stdout="\n".join(map(json.dumps, events)), stderr="")
        with tempfile.TemporaryDirectory() as tmp, patch.object(edge.subprocess, "run", return_value=proc):
            reports, _, _, _ = edge.collect(
                {"node": "s1", "caddy": "fixture", "zone_dir": tmp, "drain_dir": tmp},
                "2026-01-03T08:00:00Z",
            )
        self.assertEqual([(r["level"], r["message"]) for r in reports], [("error", edge.MOVED_WRITE_MESSAGE)])
        metadata = reports[0]["metadata"][0]
        self.assertEqual((metadata["occurrences"], metadata["upstreamReadiness"]), (1, "v1-admission-unnamed"))
        self.assertEqual(metadata["hostRuntimeReceipt"]["upstreamReadinessDetail"], "foreign-listener-status-503")

    def test_rollout_503_reports_capture_bounded_lead_failures_without_new_groups(self):
        response = {
            "logger": edge.FAILURE_LOGGER,
            "ts": 1765639800,
            "edge": "s1",
            "edge_phase": "peer-relay",
            "status": 503,
        }
        events = [
            {**response, "edge_path": "/en-GLOBAL/help", "upstream_lead_failure": "lookup:checkout"},
            {**response, "edge_path": "/en-GLOBAL/threads/incognito/new", "upstream_lead_failure": "geo:driver"},
            {**response, "edge_path": "/en-GLOBAL/help", "upstream_lead_failure": "provision:guest-pool-savepoint"},
            {**response, "edge_path": "/en-GLOBAL/threads/private-instance-data", "upstream_lead_failure": "private-data"},
        ]
        proc = MagicMock(returncode=0, stdout="\n".join(map(json.dumps, events)), stderr="")
        with tempfile.TemporaryDirectory() as tmp, patch.object(edge.subprocess, "run", return_value=proc):
            reports, _, _, _ = edge.collect(
                {"node": "s1", "caddy": "fixture", "zone_dir": tmp, "drain_dir": tmp},
                "2026-01-03T08:00:00Z",
            )
        self.assertEqual(len(reports), 1)
        self.assertEqual(reports[0]["level"], "error")
        metadata = reports[0]["metadata"][0]
        self.assertEqual(metadata["occurrences"], 4)
        self.assertEqual(
            metadata["hostRuntimeReceipt"],
            {
                "leadFailurePhases": ["geo:driver", "lookup:checkout", "provision:guest-pool-savepoint"],
                "handoffRoutes": ["help", "incognito-chat"],
            },
        )

    def test_user_503_receipt_preserves_latest_dispatch_fields_without_new_groups(self):
        response = {
            "logger": edge.FAILURE_LOGGER,
            "ts": 1765639800,
            "edge": "s2",
            "edge_phase": "local-first-selection",
            "status": 503,
            "edge_path": "/ws/events",
        }
        events = [
            {**response, "edge_method": "GET", "edge_request_outcome": "private-value"},
            {**response, "ts": response["ts"] + 1, "edge_method": "POST", "edge_request_outcome": "pre-dispatch"},
        ]
        proc = MagicMock(returncode=0, stdout="\n".join(map(json.dumps, events)), stderr="")
        with tempfile.TemporaryDirectory() as tmp, patch.object(edge.subprocess, "run", return_value=proc):
            reports, _, _, _ = edge.collect(
                {"node": "s2", "caddy": "fixture", "zone_dir": tmp, "drain_dir": tmp},
                "2026-01-03T08:00:00Z",
            )
        self.assertEqual(len(reports), 1)
        metadata = reports[0]["metadata"][0]
        self.assertEqual(metadata["occurrences"], 2)
        self.assertEqual(metadata["hostRuntimeReceipt"], {
            "edgeMethod": "POST", "edgeRequestOutcome": "pre-dispatch",
        })
        self.assertEqual(edge.request_dispatch_fields({
            "edge_method": "private-method", "edge_request_outcome": "private-value",
        }), {})

    def test_user_503_receipt_keeps_latest_request_id_past_sample_limit(self):
        response = {
            "logger": edge.FAILURE_LOGGER,
            "edge": "s2",
            "edge_phase": "local-first-selection",
            "status": 503,
        }
        ids = [f"00000000-0000-4000-8000-{i:012d}" for i in range(edge.SAMPLE_IDS + 1)]
        events = [
            {**response, "ts": 1765639800 + i, "edge_ingress_request_id": request_id}
            for i, request_id in enumerate(ids)
        ]
        events[-1].update(edge_ingress_request_id="unavailable", uuid=ids[-1])
        proc = MagicMock(returncode=0, stdout="\n".join(map(json.dumps, events[::-1])), stderr="")
        with tempfile.TemporaryDirectory() as tmp, patch.object(edge.subprocess, "run", return_value=proc):
            reports, _, _, _ = edge.collect(
                {"node": "s2", "caddy": "fixture", "zone_dir": tmp, "drain_dir": tmp},
                "2026-01-03T08:00:00Z",
            )
        report, = reports
        metadata, = report["metadata"]
        self.assertEqual(metadata["occurrences"], len(ids))
        self.assertEqual(metadata["hostRuntimeReceipt"]["latestEdgeRequestId"], ids[-1])

        proc.stdout = "\n".join(map(json.dumps, events))
        with tempfile.TemporaryDirectory() as tmp, patch.object(edge.subprocess, "run", return_value=proc):
            reports, _, _, _ = edge.collect(
                {"node": "s2", "caddy": "fixture", "zone_dir": tmp, "drain_dir": tmp},
                "2026-01-03T08:00:00Z",
            )
        metadata, = reports[0]["metadata"]
        self.assertEqual(metadata["edgeRequestIds"].split(","), ids[:-1])
        self.assertEqual(metadata["hostRuntimeReceipt"]["latestEdgeRequestId"], ids[-1])

    def test_peer_admission_under_host_steal_joins_the_readiness_steal_group(self):
        base = {
            "logger": edge.FAILURE_LOGGER,
            "ts": 1765639800,
            "edge": "s2",
            "edge_phase": "peer-relay",
            "edge_path": "/_ha/admit",
            "status": 503,
        }
        events = [
            {**base, "upstream_readiness": "v1-renderer-cpu-steal"},
            {**base, "upstream_readiness": "v1-renderer-unavailable"},
        ]
        proc = MagicMock(returncode=0, stdout="\n".join(map(json.dumps, events)), stderr="")
        with tempfile.TemporaryDirectory() as tmp, patch.object(edge.subprocess, "run", return_value=proc):
            reports, _, _, _ = edge.collect(
                {"node": "s2", "caddy": "fixture", "zone_dir": tmp, "drain_dir": tmp},
                "2026-01-03T08:00:00Z",
            )
        by_message = {(r["level"], r["message"]) for r in reports}
        self.assertEqual(
            by_message,
            {
                ("warn", "HA app readiness: renderer paused by host CPU steal"),
                ("error", "Edge admission check failed"),
            },
        )

    def test_exports_failure_lines_across_deploys_without_repeating_live_evidence(self):
        day = "2026-01-03"
        line = f"{day}T08:00:00Z ERROR original"
        recovered = f"{day}T09:00:00Z WARN recovered"
        with tempfile.TemporaryDirectory() as tmp, closing(
            sqlite3.connect(":memory:")
        ) as db:
            archive = Path(tmp, "logs")
            archive.mkdir()
            db.execute("CREATE TABLE lines(day TEXT,source TEXT,line TEXT)")
            db.execute("INSERT INTO lines VALUES(?,?,?)", (day, "app", line))
            with gzip.open(archive / "app-20260104-010000.log.gz", "wt") as file:
                print(
                    line,
                    recovered,
                    f"{day}T09:00:01Z INFO healthy",
                    "2026-01-04T00:00:00Z ERROR next day",
                    sep="\n",
                    file=file,
                )
            self.assertEqual(
                list(
                    host.export_rotated(
                        db, {"HA_APP_CONTAINER": "app", "HA_APP_DIR": tmp}, day
                    )
                ),
                [{"source": "app", "line": recovered}],
            )

    def test_delivery_on_peer_when_local_is_down(self):
        calls = []

        def req(cfg, peer, path, *args):
            calls.append(peer)
            return (200 if peer else 503), {}

        with patch.object(edge, "request", req):
            self.assertTrue(
                edge.deliver(
                    {"domain": "example.test", "peer": "192.0.2.1"},
                    {},
                    {"local": "cookie", "peer": "cookie"},
                    set(),
                )
            )
        self.assertEqual(calls, [False, True])

    def test_overflow_survives_restart_and_alerts_once(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "queue.db"
            cfg = {"node": "s1", "mailer": "/bin/true"}
            with closing(sqlite3.connect(path)) as db, db:
                edge.spool(db)
                edge.store_reports(db, [{"occurrence": i} for i in range(203)])
            with closing(sqlite3.connect(path)) as db, db, patch.object(
                edge, "deliver", return_value=False
            ), patch.object(edge.subprocess, "run") as alert:
                alert.return_value.returncode = 0
                self.assertEqual(edge.drain(db, cfg), (0, 203))
                self.assertEqual(edge.drain(db, cfg), (0, 203))
                alert.assert_called_once_with(
                    [cfg["mailer"], "--event", "backlog", f"s1 · 203 / {edge.MAX_PENDING}"],
                    check=False,
                )
            sent = []
            with closing(sqlite3.connect(path)) as db, db, patch.object(
                edge,
                "deliver",
                side_effect=lambda c, r, *a: sent.append(r["occurrence"]) or True,
            ):
                self.assertEqual(edge.drain(db, cfg), (200, 3))
                self.assertEqual(edge.drain(db, cfg), (3, 0))
            self.assertEqual(sent, list(range(203)))

    def test_collection_and_delivery_wait_for_the_shared_spool_writer(self):
        context = multiprocessing.get_context("fork")
        for hold_file_lock in (True, False):
            with self.subTest(hold_file_lock=hold_file_lock), tempfile.TemporaryDirectory() as tmp:
                path = Path(tmp, "state.sqlite3")
                attempt = context.Event()
                started = context.Event()
                committed = context.Event()

                def write_report():
                    attempt.wait()
                    started.set()
                    with host.reporter.locked_spool(path) as db, db:
                        db.execute("BEGIN IMMEDIATE")
                        self.assertEqual(edge.load_setting(db, "since", ""), "first")
                        edge.save_setting(db, "since", "second")
                    committed.set()

                child = context.Process(target=write_report)
                child.start()
                try:
                    holder = edge.locked_spool(path) if hold_file_lock else closing(
                        sqlite3.connect(path)
                    )
                    with holder as db, db:
                        edge.spool(db)
                        edge.save_setting(db, "since", "first")
                        attempt.set()
                        self.assertTrue(started.wait(5))
                        self.assertFalse(committed.wait(0.2))
                    child.join(5)
                    self.assertEqual(child.exitcode, 0)
                    self.assertTrue(committed.is_set())
                finally:
                    if child.is_alive():
                        child.kill()
                        child.join()

    def test_restart_after_first_delivery_keeps_cursor_and_remaining_group(self):
        context = multiprocessing.get_context("fork")
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp, "state.sqlite3")
            state = path.with_suffix(".json")
            cfg = {"node": "s1"}
            first = {"group": "first"}
            second = {"group": "second"}
            timestamp = 1765639800
            reached_second = context.Event()

            def deliver(_cfg, report, *_):
                if report == first:
                    return True
                reached_second.set()
                context.Event().wait()

            def run():
                with edge.locked_spool(path) as db:
                    edge.report(db, cfg, state, dry_run=False)

            with patch.object(edge, "collect", return_value=([first, second], timestamp, [], 0)):
                with patch.object(edge, "deliver", side_effect=deliver):
                    child = context.Process(target=run)
                    child.start()
                    try:
                        self.assertTrue(reached_second.wait(5))
                    finally:
                        child.kill()
                        child.join()
                with patch.object(edge, "collect", return_value=([], None, [], 0)) as collect:
                    with patch.object(edge, "deliver", return_value=True) as deliver_again:
                        run()
                    collect.assert_called_once_with(cfg, edge.iso(timestamp + 0.000001))
                    self.assertEqual([call.args[1] for call in deliver_again.call_args_list], [second])
                with edge.locked_spool(path) as db:
                    self.assertEqual(db.execute("SELECT count(*) FROM reports").fetchone(), (0,))

    def test_postgres_receipts_distinguish_operator_queries_from_backend_timeouts(self):
        domain = "example.test"
        manual = (
            "2026-12-13 13:06:07.000 UTC [415] account@db/[local] app=psql "
            "ERROR: could not identify an ordering operator for type json"
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("postgres", manual, domain),
            (
                "error",
                "PostgreSQL ERROR: other diagnostic",
                {
                    "postgresApplication": "psql",
                    "postgresDiagnostic": "ordering-operator-missing",
                },
                None,
            ),
        )
        backed = (
            "2026-12-13 13:06:07.000 UTC [416] account@db/[local] app=vibe-app-guest "
            "ERROR: 57014: canceling statement due to statement timeout"
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("postgres", backed, domain),
            (
                "error",
                "PostgreSQL ERROR: statement canceled",
                {
                    "postgresApplication": "vibe-app-guest",
                    "postgresSqlstate": "57014",
                    "postgresDiagnostic": "statement-timeout",
                    "postgresBackendPid": 416,
                },
                None,
            ),
        )
        private_app = backed.replace("vibe-app-guest", "visitor private name")
        self.assertEqual(
            host.runtime_diagnostic_receipt("postgres", private_app, domain)[2][
                "postgresApplication"
            ],
            "other",
        )

    def test_a_mistyped_operator_query_is_counted_and_its_harm_still_reports(self):
        def line(second, app, state, text, severity="ERROR"):
            return (
                f"2026-12-28T10:00:{second:02d}.000000000Z 2026-12-28 10:00:{second:02d}.000 UTC [{second}] "
                f"sqlstate={state} postgres@postgres/[local] app={app} {severity}: {text}\n"
            )

        log = "".join((
            line(1, "ops-query", "42703", 'column "nam" does not exist at character 8'),
            line(1, "ops-query", "42703", "select nam from users", "STATEMENT"),
            line(2, "ops-query", "42703", 'column "nam" does not exist at character 8'),
            line(3, "ops-query", "42601", 'syntax error at or near "fro"'),
            line(4, "ops-query", "57014", "canceling statement due to statement timeout"),
            line(5, "ops-query", "55P03", "canceling statement due to lock timeout"),
            line(6, "ops-query", "42501", "permission denied for table users"),
            line(7, "ops-query", "25006", "cannot execute UPDATE in a read-only transaction"),
            line(8, "vibe-app", "42703", 'column "nam" does not exist at character 8'),
            line(9, "psql", "42601", 'syntax error at or near "fro"'),
            line(10, "ops-query", "42725", "operator is not unique: unknown - unknown at character 8"),
            line(11, "ops-query", "42P10", "SELECT DISTINCT ON expressions must match initial ORDER BY expressions"),
        ))
        result = subprocess.CompletedProcess([], 0, "", log)
        with tempfile.TemporaryDirectory() as tmp:
            evidence = Path(tmp, "host-evidence.sqlite3")
            with closing(sqlite3.connect(evidence)) as db, db, patch.object(
                host.reporter.subprocess, "run", return_value=result,
            ), patch.object(host.reporter, "store_reports") as store:
                db.execute("CREATE TABLE lines(day,source,line)")
                host.collect_logs(db, "db", 1, 2_000_000_000, "postgres", {"node": "s1", "domain": "example.test"})
            reports = [report for call in store.call_args_list for report in call.args[1]]
            receipts = [report["metadata"][0]["hostRuntimeReceipt"] for report in reports]
            self.assertEqual(
                sorted((r["postgresApplication"], r["postgresSqlstate"]) for r in receipts),
                [
                    ("ops-query", "25006"), ("ops-query", "42501"), ("ops-query", "55P03"),
                    ("ops-query", "57014"), ("psql", "42601"), ("vibe-app", "42703"),
                ],
            )
            with patch("sys.stdout", new_callable=io.StringIO) as out:
                host.print_operator_queries(evidence)
            self.assertEqual(out.getvalue(), (
                "2026-12-28 1 ambiguous function or operator\n2026-12-28 1 other mistake in the query\n"
                "2026-12-28 1 syntax\n2026-12-28 2 unknown column\n"
            ))

    def test_postgres_fatal_receipts_preserve_connection_termination_reason(self):
        prefix = (
            "2026-12-15 11:57:04.000 UTC [416] account@db/[local] app=vibe-app-guest "
            "FATAL: terminating connection due to "
        )
        cases = {
            "administrator command": "administrator-command",
            "idle-in-transaction timeout": "idle-in-transaction-timeout",
            "idle-session timeout": "idle-session-timeout",
            "transaction timeout": "transaction-timeout",
            "conflict with recovery": "recovery-conflict",
        }
        for reason, label in cases.items():
            with self.subTest(reason=reason):
                self.assertEqual(
                    host.runtime_diagnostic_receipt("postgres", prefix + reason, "example.test"),
                    (
                        "error",
                        "PostgreSQL FATAL: connection terminated",
                        {
                            "postgresApplication": "vibe-app-guest",
                            "postgresDiagnostic": label,
                            "postgresBackendPid": 416,
                        },
                        None,
                    ),
                )

    def test_postgres_termination_samples_keep_pid_and_time_without_splitting_groups(self):
        prefix = (
            "2026-12-15 11:57:04.000 UTC [{}] private_user@private_db app=vibe-app-guest "
            "FATAL: terminating connection due to idle-in-transaction timeout"
        )
        events = [
            ("2026-12-15T11:57:04.000Z", 416),
            ("2026-12-15T11:57:05.000Z", 418),
        ]
        proc = MagicMock()
        proc.stdout = io.StringIO()
        proc.stderr = io.StringIO(
            "".join(f"{at} {prefix.format(pid)}\n" for at, pid in reversed(events))
        )
        proc.wait.return_value = 0
        with closing(sqlite3.connect(":memory:")) as db, mock_container_logs(proc):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_logs(db, "db", 1, 2, "postgres", {"node": "s1", "domain": "example.test"})
            reports = db.execute("SELECT payload FROM reports").fetchall()
        self.assertEqual(len(reports), 1)
        report = json.loads(reports[0][0])
        self.assertEqual(report["metadata"][0]["occurrences"], 2)
        self.assertEqual(
            report["metadata"][0]["hostRuntimeReceipt"]["postgresBackendSamples"],
            [{"backendPid": pid, "at": at} for at, pid in events],
        )
        self.assertNotIn("private_", json.dumps(report))
        window = edge.report_with_occurrence_evidence(report)["metadata"][1]["occurrenceEvidence"]
        self.assertEqual(window["postgresBackendPid"], 418)
        self.assertEqual(window["postgresBackendAt"], events[-1][0])

    def test_unclassified_postgres_fatal_keeps_redacted_backend_reference(self):
        line = (
            "2026-12-17 19:25:55.616 UTC [416] "
            "private_user@private_db app=private_app FATAL: unfamiliar failure private_detail"
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("postgres", line, "example.test"),
            (
                "error",
                "PostgreSQL FATAL: other diagnostic",
                {"postgresApplication": "other", "postgresBackendPid": 416},
                None,
            ),
        )

    def test_postgres_parallel_worker_termination_has_its_own_fatal_receipt(self):
        prefix = "2026-12-26 12:14:23.973 UTC [416] "
        for state in ("", "sqlstate=57P01 "):
            with self.subTest(state=state):
                line = prefix + state + 'FATAL: terminating background worker "parallel worker" due to administrator command'
                self.assertEqual(
                    host.runtime_diagnostic_receipt("postgres", line, "example.test"),
                    (
                        "error",
                        "PostgreSQL FATAL: parallel worker terminated",
                        {
                            "postgresApplication": "unspecified",
                            "postgresBackendPid": 416,
                            **({"postgresSqlstate": "57P01"} if state else {}),
                        },
                        None,
                    ),
                )

    def test_postgres_samples_keep_only_exact_statement_kind(self):
        for state, error, statement, kind in (
            ("57014", "canceling statement due to statement timeout", "SELECT private_column FROM private_table", "select"),
            ("42703", 'column "private_field" of relation "private_relation" does not exist', "UPDATE private_relation SET private_field = 1", "update"),
        ):
            with self.subTest(state=state):
                self.assert_postgres_statement_kind(state, error, statement, kind)

    def assert_postgres_statement_kind(self, state, error, statement, kind):
        at = "2026-12-17T04:19:16.617Z"
        prefix = (
            f"2026-12-17 04:19:16.617 UTC [416] sqlstate={state} "
            "private_user@private_db app=vibe-app "
        )
        other_backend = prefix.replace("[416]", "[417]")
        proc = MagicMock()
        proc.stdout = io.StringIO()
        proc.stderr = io.StringIO(
            f"{at} {prefix}ERROR: {error}\n"
            f"{at} {other_backend}STATEMENT: DELETE FROM private_table\n"
            f"{at} {prefix}STATEMENT: {statement}\n"
        )
        proc.wait.return_value = 0
        with closing(sqlite3.connect(":memory:")) as db, mock_container_logs(proc):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_logs(db, "db", 1, 2, "postgres", {"node": "s1", "domain": "example.test"})
            reports = db.execute("SELECT payload FROM reports").fetchall()
        self.assertEqual(len(reports), 1)
        report = json.loads(reports[0][0])
        self.assertEqual(report["metadata"][0]["occurrences"], 1)
        self.assertEqual(
            report["metadata"][0]["hostRuntimeReceipt"]["postgresBackendSamples"],
            [{"backendPid": 416, "at": at, "statementKind": kind}],
        )
        self.assertNotIn("private_", json.dumps(report))

    def test_postgres_connection_receipts_keep_bounded_failure_reasons(self):
        cases = (
            ("FATAL: the database system is in recovery mode", "FATAL: other diagnostic", "database-recovery"),
            ("FATAL: the database system is starting up", "FATAL: other diagnostic", "database-startup"),
            ("FATAL: connection to client lost", "FATAL: other diagnostic", "client-connection-lost"),
            ("FATAL: could not send data to client: private driver detail", "FATAL: other diagnostic", "client-write-failed"),
            ("ERROR: canceling statement due to conflict with recovery", "ERROR: recovery conflict", "recovery-conflict"),
        )
        for text, summary, diagnostic in cases:
            with self.subTest(diagnostic=diagnostic):
                self.assertEqual(
                    host.runtime_diagnostic_receipt("postgres", "[416] " + text, "example.test"),
                    (
                        "error",
                        "PostgreSQL " + summary,
                        {
                            "postgresApplication": "unspecified",
                            "postgresDiagnostic": diagnostic,
                            **({"postgresBackendPid": 416} if diagnostic == "recovery-conflict" else {}),
                        },
                        None,
                    ),
                )

    def test_postgres_missing_connection_targets_have_distinct_redacted_receipts(self):
        for target, sqlstate in (("database", None), ("role", "28000")):
            with self.subTest(target=target):
                state_prefix = f"sqlstate={sqlstate} " if sqlstate else ""
                line = (
                    f'[416] {state_prefix}private_user@private_db app=psql '
                    f'FATAL: {target} "ambiguous "private" target" does not exist'
                )
                self.assertEqual(
                    host.runtime_diagnostic_receipt("postgres", line, "example.test"),
                    (
                        "error",
                        f"PostgreSQL FATAL: {target} does not exist",
                        {
                            "postgresApplication": "psql",
                            **({"postgresSqlstate": sqlstate} if sqlstate else {}),
                            "postgresBackendPid": 416,
                        },
                        None,
                    ),
                )

    def test_edge_upload_receipt_reports_an_upload_that_ended_early(self):
        domain = "example.test"
        request_id = "9f6b5a32-3637-4d51-ba3f-2c63c2a9496b"
        ingress_id = "22222222-2222-4222-8222-222222222222"
        cut = {
            "level": "info",
            "logger": "http.log.access.unbottled_api_write",
            "msg": "handled request",
            "status": 0,
            "bytes_read": 17390250,
            "request_content_length": "17681374",
            "duration": 20.775233933,
            "api_request_id": request_id,
            "edge_ingress_request_id": ingress_id,
            "api_path": "/api/en-GLOBAL/vibe/agent/ai-stream/stream",
        }
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(cut), domain),
            (
                "warn",
                "Edge upload receipt",
                {
                    "edgeReceiptRequestId": request_id,
                    "edgeIngressRequestId": ingress_id,
                    "bytesRead": 17390250,
                    "contentLength": 17681374,
                    "elapsedMs": 20775,
                },
                None,
            ),
        )
        for changed in (
            {"bytes_read": 17681374},
            {"status": 200},
            {"api_request_id": "not-a-uuid"},
            {"request_content_length": "0"},
            {"logger": "http.log.access.unbottled_failures"},
            {"upstream_error_class": "upstream-body-write"},
            {"edge_error_class": "client-body-read"},
            {"edge_error_class": "client-body-aborted", "upstream_error_class": "upstream-dial"},
            {"bytes_read": -1},
            {"duration": float("inf")},
        ):
            with self.subTest(changed=changed):
                self.assertIsNone(
                    host.runtime_diagnostic_receipt(
                        "caddy", json.dumps({**cut, **changed}), domain
                    )
                )

    def test_archives_browser_transport_logs_with_exact_request_ids(self):
        request_id = "9f6b5a32-3637-4d51-ba3f-2c63c2a9496b"
        upload_id = "11111111-1111-4111-8111-111111111111"
        timestamp = "2026-12-16T06:51:49Z"
        private_fields = {
            "request": {"uri": "/api/private-thread?token=sample"},
            "resp_headers": {"Set-Cookie": ["private-cookie"]},
            "api_path": "/api/private-thread",
            "ws_transport_peer_port": "54321",
        }
        write = {
            "logger": host.API_WRITE_LOGGER,
            "msg": "handled request",
            "api_request_id": upload_id,
            "status": 200,
            "bytes_read": 2506742,
            "request_content_length": "2506742",
            "duration": 44.241,
            "api_http_protocol": "HTTP/2.0",
            "edge_phase": "local-first-selection",
        }
        events = [
            {"logger": host.WS_ACCESS_LOGGER, "ws_request_id": request_id, "status": 403},
            {
                "logger": host.WS_CLOSE_LOGGER,
                "ws_request_id": request_id,
                "hop": "peer-relay",
                "side": "upstream",
                "operation": "read",
                "result": "reset",
                "route_phase": "unexpected/private-label",
            },
            write,
            {
                **write,
                "status": 503,
                "bytes_read": 1600,
                "request_content_length": "",
                "upstream_error_class": "upstream-body-write",
            },
            {**write, "api_request_id": "unvalidated-id"},
        ]
        proc = MagicMock()
        proc.stdout = io.StringIO(
            "".join(
                f"{timestamp} {json.dumps({**event, **private_fields, 'level': 'info'})}\n"
                for event in events
            )
        )
        proc.stderr = io.StringIO()
        proc.wait.return_value = 0
        with closing(sqlite3.connect(":memory:")) as db, mock_container_logs(proc):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_logs(
                db, "caddy", 1, 2, "caddy", {"node": "s2", "domain": "example.test"}
            )
            lines = db.execute(
                "SELECT line FROM lines WHERE day=? AND source=? ORDER BY rowid",
                ("2026-12-16", "caddy"),
            ).fetchall()
            self.assertEqual(db.execute("SELECT COUNT(*) FROM reports").fetchone()[0], 0)
        records = [json.loads(row[0]) for row in lines]
        self.assertEqual(records, [
            {
                "logger": host.WS_ACCESS_LOGGER, "timestamp": timestamp,
                "ws_request_id": request_id, "status": 403,
            },
            {
                "logger": host.WS_CLOSE_LOGGER, "timestamp": timestamp,
                "ws_request_id": request_id, "hop": "peer-relay",
                "side": "upstream", "operation": "read", "result": "reset",
            },
            {
                "logger": host.API_WRITE_LOGGER, "timestamp": timestamp,
                "api_request_id": upload_id, "status": 200, "elapsed_ms": 44241,
                "bytes_read": 2506742, "request_content_length": 2506742,
                "api_http_protocol": "HTTP/2.0", "edge_phase": "local-first-selection",
            },
            {
                "logger": host.API_WRITE_LOGGER, "timestamp": timestamp,
                "api_request_id": upload_id, "status": 503, "elapsed_ms": 44241,
                "bytes_read": 1600, "upstream_error_class": "upstream-body-write",
                "api_http_protocol": "HTTP/2.0", "edge_phase": "local-first-selection",
            },
        ])

    def test_archives_the_cause_of_a_native_caddy_upload_abort(self):
        event = {
            "logger": host.API_WRITE_LOGGER,
            "api_request_id": "11111111-1111-4111-8111-111111111111",
            "status": 499,
            "bytes_read": 300,
            "request_content_length": "1029",
        }
        timestamp = "2026-12-17T19:49:37Z"
        for status in (0, 499):
            with self.subTest(status=status):
                aborted = host.client_transport_archive(
                    json.dumps({**event, "status": status}), timestamp,
                )
                self.assertEqual(aborted["edge_error_class"], "client-body-aborted")
        for fields in (
            {"bytes_read": 1029},
            {"request_content_length": ""},
            {"status": 503},
            {"upstream_error_class": "upstream-body-write"},
        ):
            with self.subTest(fields=fields):
                unproven = host.client_transport_archive(
                    json.dumps({**event, **fields}), timestamp,
                )
                self.assertNotIn("edge_error_class", unproven)

    def test_archives_both_hops_of_an_interrupted_navigation(self):
        for error, phase in (
            ("writing: stream closed", "writing"),
            ("reading: context canceled", "reading"),
        ):
            with self.subTest(error=error):
                self.assert_archived_navigation_hops(error, phase)

    def test_archives_both_hops_of_a_client_canceled_event_stream_after_fresh_admission(self):
        for lane in ("first", "other", "shed"):
            with self.subTest(lane=lane):
                self.assert_archived_navigation_hops(
                    "reading: context canceled", "reading", fresh_lane=lane,
                )

    def test_public_disconnect_receipt_survives_the_collection_boundary(self):
        self.assert_archived_navigation_hops("writing: stream closed", "writing", split=True)

    def test_relay_close_can_arrive_before_the_public_receipt(self):
        self.assert_archived_navigation_hops("writing: stream closed", "writing", split=True, relay_first=True)

    def test_peer_exact_match_archives_only_the_corresponding_relay_disconnect(self):
        known = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
        absent = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"
        timestamp = "2026-12-17T22:36:11Z"
        relay = {
            "logger": "http.handlers.reverse_proxy",
            "level": "warn",
            "msg": "aborting with incomplete response",
            "error": "reading: context canceled",
            "upstream": "127.0.0.1:19381",
            "request": {
                "host": "example.test", "remote_ip": "203.0.113.10",
                "proto": "HTTP/2.0", "uri": "/en-US/story", "method": "GET",
            },
        }
        def line(request_id):
            return f"{timestamp} " + json.dumps({
                **relay,
                "request": {**relay["request"], "headers": {
                    "X-HA-Relay": ["1"], "X-Vibe-Edge-Request-Id": [request_id],
                }},
            }) + "\n"

        with closing(sqlite3.connect(":memory:")) as db, patch.object(
            host, "peer_public_disconnect_ids", return_value={known},
        ) as lookup:
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            for start, stdout in enumerate([line(known.upper()) + line(absent), ""], 1):
                proc = MagicMock(stdout=io.StringIO(stdout), stderr=io.StringIO(), **{"wait.return_value": 0})
                with mock_container_logs(proc):
                    host.collect_logs(
                        db, "caddy", start, start + 1, "caddy",
                        {"node": "s2", "domain": "example.test"},
                        peer_env={"HA_PEER_WG": "192.0.2.1"} if start == 2 else None,
                    )
            lookup.assert_called_once_with({"HA_PEER_WG": "192.0.2.1"}, [known, absent])
            records = [json.loads(row[0]) for row in db.execute("SELECT line FROM lines")]
            self.assertEqual([(r["level"], r["edgeRequestIds"]) for r in records], [
                ("info", known), ("warn", absent),
            ])
            self.assertEqual(records[0]["hostRuntimeReceipt"]["disconnectProof"], "peer-public-edge")
            self.assertNotIn("disconnectProof", records[1]["hostRuntimeReceipt"])
            self.assertEqual(db.execute("SELECT COUNT(*) FROM reports").fetchone()[0], 1)

    def test_admission_check_ends_with_the_visitors_request_it_names(self):
        """Prod 33mbLVs0 2026-12-27 22:11:46 S1: a read ended with status 0 after
        11 ms, and the admission check it was waiting for one millisecond later."""
        visitor = "dddddddd-dddd-4ddd-8ddd-dddddddddddd"
        read = {
            "logger": host.API_READ_LOGGER, "msg": "handled request", "status": 0,
            "duration": 0.0115, "api_request_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
            "edge_ingress_request_id": visitor, "edge_request_id": visitor,
        }

        def check(headers):
            return {
                "level": "warn", "logger": "http.handlers.reverse_proxy",
                "msg": "aborting with incomplete response",
                "error": "reading: context canceled", "upstream": "203.0.113.10:443",
                "request": {
                    "remote_ip": "127.0.0.1", "proto": "HTTP/1.1", "method": "GET",
                    "host": "example.test", "uri": "/_ha/ready",
                    "headers": {"X-Ha-Relay": ["1"], **headers},
                },
            }

        named = {"X-Vibe-Edge-Request-Id": [visitor]}
        for events, level in (
            ([read, check(named)], "info"),
            ([check(named)], "warn"),
            ([read, check({})], "warn"),
        ):
            with self.subTest(events=len(events), level=level), closing(
                sqlite3.connect(":memory:")
            ) as db:
                edge.spool(db)
                db.execute("CREATE TABLE lines(day,source,line)")
                stdout = "".join(
                    f"2026-12-17T22:11:46Z {json.dumps(event)}\n" for event in events
                )
                proc = MagicMock(
                    stdout=io.StringIO(stdout), stderr=io.StringIO(),
                    **{"wait.return_value": 0},
                )
                with mock_container_logs(proc):
                    host.collect_logs(
                        db, "caddy", 1, 2, "caddy", {"node": "s1", "domain": "example.test"},
                    )
                # Without proof the check waits for the peer's receipt or is reported.
                levels = [json.loads(line).get("level") for (line,) in db.execute(
                    "SELECT line FROM lines")]
                self.assertEqual("info" in levels, level == "info")

    def test_recent_relay_cancel_waits_for_the_peers_deferred_public_receipt(self):
        """Prod 12-18 20:27 rd2t: S1 deferred its collection during its deploy gap,
        so S2's lookup found no public receipt yet and reported the client's own
        7 ms cancel as a warning. A recent relay row stays pending instead."""
        late = "cccccccc-cccc-4ccc-8ccc-cccccccccccc"
        timestamp = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        stdout = f"{timestamp} " + json.dumps({
            "logger": "http.handlers.reverse_proxy",
            "level": "warn",
            "msg": "aborting with incomplete response",
            "error": "reading: context canceled",
            "upstream": "127.0.0.1:19381",
            "request": {
                "host": "example.test", "remote_ip": "203.0.113.10",
                "proto": "HTTP/2.0", "uri": "/ws/events", "method": "GET",
                "headers": {"X-HA-Relay": ["1"], "X-Vibe-Edge-Request-Id": [late]},
            },
        }) + "\n"
        peer = {"HA_PEER_WG": "192.0.2.1"}
        with closing(sqlite3.connect(":memory:")) as db:
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            for start, (lines, matches) in enumerate([(stdout, set()), ("", {late})], 1):
                proc = MagicMock(stdout=io.StringIO(lines), stderr=io.StringIO(), **{"wait.return_value": 0})
                with mock_container_logs(proc), patch.object(
                    host, "peer_public_disconnect_ids", return_value=matches,
                ):
                    host.collect_logs(
                        db, "caddy", start, start + 1, "caddy",
                        {"node": "s2", "domain": "example.test"}, peer_env=peer,
                    )
                if start == 1:
                    # No receipt yet and inside the wait: nothing reported, still pending.
                    self.assertEqual(db.execute("SELECT COUNT(*) FROM reports").fetchone()[0], 0)
                    self.assertEqual(db.execute("SELECT COUNT(*) FROM pending_relay_disconnects").fetchone()[0], 1)
            records = [json.loads(row[0]) for row in db.execute("SELECT line FROM lines")]
            self.assertEqual([(r["level"], r["hostRuntimeReceipt"].get("disconnectProof")) for r in records],
                             [("info", "peer-public-edge")])
            self.assertEqual(db.execute("SELECT COUNT(*) FROM reports").fetchone()[0], 0)
            self.assertEqual(db.execute("SELECT COUNT(*) FROM pending_relay_disconnects").fetchone()[0], 0)

    def test_public_write_abandoned_before_an_answer_proves_the_inner_cancel(self):
        """Prod 12-19 00:00:51 S1 rd2t: a web-vitals beacon left after 85 ms. The
        public api_write access log said status 0 with the whole body read; the
        inner peer hop's "reading: context canceled" was still reported as a warning."""
        edge_id = "dddddddd-dddd-4ddd-8ddd-dddddddddddd"
        browser_id = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee"
        timestamp = "2026-12-19T00:00:51.4944983Z"
        inner = f"{timestamp} " + json.dumps({
            "logger": "http.handlers.reverse_proxy",
            "level": "warn",
            "msg": "aborting with incomplete response",
            "error": "reading: context canceled",
            "upstream": "198.51.100.20:443",
            "request": {
                "remote_ip": "127.0.0.1", "proto": "HTTP/1.1", "method": "POST",
                "host": "example.test", "uri": "/api/en-GLOBAL/analytics/web-vitals",
                "headers": {"X-Vibe-Edge-Request-Id": [edge_id], "X-Request-Id": [browser_id]},
            },
        }) + "\n"
        def access(**fields):
            return f"{timestamp} " + json.dumps({
                "level": "info", "logger": "http.log.access.unbottled_api_write",
                "msg": "handled request", "bytes_read": 174, "duration": 0.085,
                "status": 0, "edge_ingress_request_id": edge_id, "edge_request_id": edge_id,
                "edge_phase": "peer-first-selection", "upstream_error_class": "",
                "request_content_length": "174", "api_request_id": browser_id,
                "api_method": "POST", "api_http_protocol": "HTTP/2.0", **fields,
            }) + "\n"
        for fields, proven in (
            ({}, True),
            ({"status": 200}, False),
            ({"upstream_error_class": "upstream-timeout"}, False),
        ):
            with self.subTest(fields=fields), closing(sqlite3.connect(":memory:")) as db:
                edge.spool(db)
                db.execute("CREATE TABLE lines(day,source,line)")
                # The relay row waits in pending_relay_disconnects until the next collection.
                for start, stdout in enumerate([access(**fields) + inner, ""], 1):
                    proc = MagicMock(stdout=io.StringIO(stdout), stderr=io.StringIO(),
                                     **{"wait.return_value": 0})
                    with mock_container_logs(proc), patch.object(
                        host, "RELAY_PROOF_WAIT_SECONDS", 0,
                    ):
                        host.collect_logs(db, "caddy", start, start + 1, "caddy",
                                          {"node": "s1", "domain": "example.test"})
                rows = [json.loads(r[0]) for r in db.execute("SELECT line FROM lines")]
                relay = [r for r in rows if r.get("message", "").startswith("Caddy incomplete response")]
                reports = db.execute("SELECT COUNT(*) FROM reports").fetchone()[0]
                if proven:
                    self.assertEqual(relay[0]["level"], "info")
                    self.assertEqual(relay[0]["hostRuntimeReceipt"]["disconnectProof"], "local-public-edge")
                    self.assertEqual(reports, 0)
                else:
                    self.assertEqual(reports, 1)

    def test_public_read_receipt_proves_the_inner_writer_break(self):
        """Prod 1X1U 2026-12-19 10:12:36 S1: an in-app browser left a GET after
        83 ms. The 127.0.0.1 relay listener's write got "broken pipe"; the public
        hop logged no abort line (a canceled copy is not a Caddy error), so the
        warning stayed unexplained without a public receipt for API reads."""
        edge_id = "abababab-abab-4bab-8bab-abababababab"
        browser_id = "cdcdcdcd-cdcd-4dcd-8dcd-cdcdcdcdcdcd"
        timestamp = "2026-12-19T10:12:36.8945024Z"
        inner = f"{timestamp} " + json.dumps({
            "logger": "http.handlers.reverse_proxy",
            "level": "warn",
            "msg": "aborting with incomplete response",
            "error": "writing: write tcp 127.0.0.1:19382->127.0.0.1:39684: write: broken pipe",
            "upstream": "198.51.100.20:443",
            "request": {
                "remote_ip": "127.0.0.1", "proto": "HTTP/1.1", "method": "GET",
                "host": "example.test", "uri": "/api/fr-FR/vibe/help-tool",
                "headers": {"X-Vibe-Edge-Request-Id": [edge_id], "X-Request-Id": [browser_id]},
            },
        }) + "\n"
        def access(**fields):
            return f"{timestamp} " + json.dumps({
                "level": "info", "logger": "http.log.access.unbottled_api_read",
                "msg": "handled request", "bytes_read": 0, "duration": 0.084,
                "size": 4096, "status": 200, "edge_ingress_request_id": edge_id,
                "edge_request_id": edge_id, "edge_phase": "peer-first-selection",
                "upstream_error_class": "", "api_request_id": browser_id,
                "api_http_protocol": "HTTP/2.0", **fields,
            }) + "\n"
        relayed_id = "efefefef-efef-4fef-8fef-efefefefefef"
        for fields, proven in (
            ({}, True),
            ({"status": 0}, True),
            # The relayed hop logs the originating id under its own uuid: it
            # only saw the relaying edge, never the browser.
            ({"edge_request_id": relayed_id}, False),
            ({"upstream_error_class": "upstream-connection-break"}, False),
            ({"edge_error_class": "upstream-timeout", "status": 503}, False),
            ({"status": 502}, False),
        ):
            with self.subTest(fields=fields), closing(sqlite3.connect(":memory:")) as db:
                edge.spool(db)
                db.execute("CREATE TABLE lines(day,source,line)")
                for start, stdout in enumerate([access(**fields) + inner, ""], 1):
                    proc = MagicMock(stdout=io.StringIO(stdout), stderr=io.StringIO(),
                                     **{"wait.return_value": 0})
                    with mock_container_logs(proc), patch.object(
                        host, "RELAY_PROOF_WAIT_SECONDS", 0,
                    ):
                        host.collect_logs(db, "caddy", start, start + 1, "caddy",
                                          {"node": "s1", "domain": "example.test"})
                rows = [json.loads(r[0]) for r in db.execute("SELECT line FROM lines")]
                relay = [r for r in rows if r.get("message", "").startswith("Caddy incomplete response")]
                reports = db.execute("SELECT COUNT(*) FROM reports").fetchone()[0]
                if proven:
                    self.assertEqual(relay[0]["level"], "info")
                    self.assertEqual(relay[0]["hostRuntimeReceipt"]["disconnectProof"], "local-public-edge")
                    self.assertEqual(reports, 0)
                else:
                    self.assertEqual(reports, 1)

    def test_public_page_receipt_proves_the_inner_read_cancel(self):
        """Prod rd2tYT 2026-12-27 16:39:59 S2: a browser left a page after 147 ms.
        The origin hop logged "reading: context canceled", the public hop nothing."""
        edge_id = "abababab-abab-4bab-8bab-abababababab"
        timestamp = "2026-12-27T16:39:59.0442717Z"
        inner = f"{timestamp} " + json.dumps({
            "logger": "http.handlers.reverse_proxy", "level": "warn",
            "msg": "aborting with incomplete response",
            "error": "reading: context canceled", "upstream": "fixture-app:3000",
            "request": {
                "remote_ip": "127.0.0.1", "proto": "HTTP/1.1", "method": "GET",
                "host": "example.test", "uri": "/en-US/story/blog/fixture",
                "headers": {"X-Vibe-Edge-Request-Id": [edge_id]},
            },
        }) + "\n"
        def access(**fields):
            return f"{timestamp} " + json.dumps({
                "level": "info", "logger": host.PAGE_READ_LOGGER,
                "msg": "handled request", "duration": 0.147, "status": 0,
                "edge_ingress_request_id": edge_id, "edge_request_id": edge_id, **fields,
            }) + "\n"
        for receipt, proven in (
            (access(), True),
            (access(status=200), True),
            ("", False),
            (access(edge_request_id="efefefef-efef-4fef-8fef-efefefefefef"), False),
            (access(edge_error_class="upstream-timeout", status=503), False),
        ):
            with self.subTest(receipt=receipt), closing(sqlite3.connect(":memory:")) as db:
                edge.spool(db)
                db.execute("CREATE TABLE lines(day,source,line)")
                for start, stdout in enumerate([receipt + inner, ""], 1):
                    proc = MagicMock(stdout=io.StringIO(stdout), stderr=io.StringIO(),
                                     **{"wait.return_value": 0})
                    with mock_container_logs(proc), patch.object(host, "RELAY_PROOF_WAIT_SECONDS", 0):
                        host.collect_logs(db, "caddy", start, start + 1, "caddy",
                                          {"node": "s2", "domain": "example.test"})
                rows = [json.loads(r[0]) for r in db.execute("SELECT line FROM lines")]
                self.assertFalse([r for r in rows if r.get("logger") == host.PAGE_READ_LOGGER])
                self.assertEqual([r["level"] for r in rows], ["info" if proven else "warn"])
                self.assertEqual(db.execute("SELECT COUNT(*) FROM reports").fetchone()[0], 0 if proven else 1)

    def test_relayed_write_receipt_is_not_client_proof(self):
        """A status 0 at the relayed hop means the relaying edge left, not the browser."""
        receipt = {
            "logger": host.API_WRITE_LOGGER, "status": 0, "bytes_read": 10,
            "request_content_length": 10,
            "edge_ingress_request_id": "abababab-abab-4bab-8bab-abababababab",
            "edge_request_id": "efefefef-efef-4fef-8fef-efefefefefef",
        }
        self.assertIsNone(host.public_write_abandoned(receipt))
        receipt["edge_request_id"] = receipt["edge_ingress_request_id"]
        self.assertEqual(host.public_write_abandoned(receipt), receipt["edge_request_id"])

    def test_public_websocket_handshake_cancel_proves_the_inner_read_cancellation(self):
        edge_id = "abababab-abab-4bab-8bab-abababababab"
        browser_id = "cdcdcdcd-cdcd-4dcd-8dcd-cdcdcdcdcdcd"
        timestamp = "2026-12-20T00:01:02Z"
        inner = {
            "logger": "http.handlers.reverse_proxy",
            "level": "warn",
            "msg": "aborting with incomplete response",
            "error": "reading: context canceled",
            "upstream": "198.51.100.20:3000",
            "request": {
                "remote_ip": "127.0.0.1",
                "proto": "HTTP/1.1",
                "method": "GET",
                "host": "example.test",
                "uri": "/ws",
                "headers": {"X-Vibe-Edge-Request-Id": [edge_id]},
            },
        }
        public = {
            "level": "info",
            "logger": host.WS_ACCESS_LOGGER,
            "ws_request_id": browser_id,
            "status": 499,
            "duration": 0.083,
            "edge_ingress_request_id": edge_id,
            "edge_request_id": edge_id,
            "ws_http_protocol": "HTTP/1.1",
        }
        for fields, proven in (
            ({}, True),
            ({"status": 0}, True),
            ({"status": 101}, False),
            ({"status": 200, "ws_connect": True}, False),
            ({"status": 200}, False),
            ({"edge_request_id": browser_id}, False),
            ({"upstream_error_class": "upstream-connection-break"}, False),
        ):
            with self.subTest(fields=fields), closing(sqlite3.connect(":memory:")) as db:
                edge.spool(db)
                db.execute("CREATE TABLE lines(day,source,line)")
                combined = "".join(
                    f"{timestamp} {json.dumps(event)}\n"
                    for event in ({**public, **fields}, inner)
                )
                events = (combined, "")
                for start, stdout in enumerate(events, 1):
                    proc = MagicMock(stdout=io.StringIO(stdout), stderr=io.StringIO(),
                                     **{"wait.return_value": 0})
                    with mock_container_logs(proc), patch.object(
                        host, "RELAY_PROOF_WAIT_SECONDS", 0,
                    ):
                        host.collect_logs(db, "caddy", start, start + 1, "caddy",
                                          {"node": "s2", "domain": "example.test"})
                rows = [json.loads(row[0]) for row in db.execute("SELECT line FROM lines")]
                relay = next(
                    row for row in rows
                    if row.get("message", "").startswith("Caddy incomplete response")
                )
                self.assertEqual(relay["level"], "info" if proven else "warn")
                self.assertEqual(
                    relay["hostRuntimeReceipt"].get("disconnectProof"),
                    "local-public-edge" if proven else None,
                )
                reports = db.execute("SELECT COUNT(*) FROM reports").fetchone()[0]
                self.assertEqual(reports, int(not proven))

    def test_peer_lookup_rejects_nonmatching_or_failed_replies(self):
        known = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
        env = {"HA_PEER_WG": "192.0.2.1"}
        valid = MagicMock(returncode=0, stdout=known + "\n")
        with patch.object(host.subprocess, "run", return_value=valid) as run:
            self.assertEqual(host.peer_public_disconnect_ids(env, [known]), {known})
            self.assertEqual(run.call_args.args[0][-1], "public-disconnect-ids")
            self.assertEqual(run.call_args.kwargs["input"], known + "\n")
            valid.returncode = 2
            self.assertEqual(host.peer_public_disconnect_ids(env, [known]), set())
            valid.returncode = 0
            valid.stdout += "unrequested\n"
            self.assertEqual(host.peer_public_disconnect_ids(env, [known]), set())

    def test_unmatched_relay_read_cancellation_remains_reportable(self):
        event = {
            "logger": "http.handlers.reverse_proxy",
            "level": "warn",
            "msg": "aborting with incomplete response",
            "error": "reading: context canceled",
            "upstream": "127.0.0.1:19381",
            "request": {
                "remote_ip": "127.0.0.1",
                "proto": "HTTP/1.1",
                "host": "example.test",
                "uri": "/en-US/story",
            },
        }
        level, _, evidence, _ = host.runtime_diagnostic_receipt(
            "caddy", json.dumps(event), "example.test",
        )
        self.assertEqual(level, "warn")
        self.assertTrue(evidence["incomingRequestCanceled"])

    def test_public_http10_read_cancellation_is_a_client_departure(self):
        """Prod rd2tYT 2026-12-19: an HTTP/1.0 client left /en-GLOBAL/story after
        84 ms; the public hop's canceled read was reported as unexplained."""
        event = {
            "logger": "http.handlers.reverse_proxy",
            "level": "warn",
            "msg": "aborting with incomplete response",
            "error": "reading: context canceled",
            "upstream": "127.0.0.1:19381",
            "request": {
                "remote_ip": "203.0.113.10",
                "proto": "HTTP/1.0",
                "host": "example.test",
                "uri": "/en-US/story",
                "headers": {
                    "X-Vibe-Edge-Request-Id": ["22222222-2222-4222-8222-222222222222"],
                },
            },
        }
        level, _, evidence, _ = host.runtime_diagnostic_receipt(
            "caddy", json.dumps(event), "example.test",
        )
        self.assertEqual(evidence["httpProtocol"], "HTTP/1.0")
        self.assertEqual(evidence["edgeHop"], "public-edge")
        self.assertEqual(level, "info")

    def test_docker_exec_attach_loss_preserves_error_and_unknown_exit(self):
        entry = {
            "_SYSTEMD_UNIT": "docker.service",
            "SYSLOG_IDENTIFIER": "dockerd",
            "MESSAGE": 'time="2026-12-19T16:07:04.427678597Z" level=error msg="Error running exec 86a5 in container: exec attach failed: error attaching stdout stream: write unix /run/docker.sock->@: write: broken pipe"',
        }
        level, message, details, unit = host.journal_diagnostic_receipt(entry, "next-vibe-app")
        self.assertEqual(
            (level, message, details["dockerCause"], unit),
            ("error", "Docker exec output delivery failed", "exec-attach-output-failed", "docker.service"),
        )
        self.assertEqual(details["dockerExecRef"], "86a5")
        self.assertEqual(details["dockerExecTerminalState"], "unknown")
        reset = {**entry, "MESSAGE": entry["MESSAGE"].replace("broken pipe", "connection reset by peer")}
        reset_receipt = host.journal_diagnostic_receipt(reset, "next-vibe-app")
        self.assertEqual(reset_receipt, (level, message, details, unit))
        other = {**entry, "MESSAGE": 'time="2026-12-19T16:07:04Z" level=error msg="Error running exec 86a5 in container: exec attach failed: OCI runtime exec failed"'}
        self.assertEqual(host.journal_diagnostic_receipt(other, "next-vibe-app")[1], "Docker daemon error")

    def test_docker_refusals_name_their_reason_without_the_command(self):
        """Prod 2026-12-26: three groups were hand-typed diagnostics (`docker top`
        without a PID column, `exec` of a missing binary) and did not say so."""
        cases = (
            (
                'level=error msg="Handler for GET /containers/{name:.*}/top returned error" '
                'error-response="Couldn\'t find PID field in ps output" request-url="/v1.56/containers/x/top?ps_args=secret"',
                "error", "Docker daemon error",
                {"dockerCause": "daemon-error", "dockerReason": "top-format-without-pid",
                 "dockerApi": "get /containers/{name:.*}/top"},
            ),
            (
                'level=error msg="Error running exec 53ed in container: OCI runtime exec failed: exec failed: '
                'unable to start container process: exec: \\"secret\\": executable file not found in $PATH"',
                "error", "Docker daemon error",
                {"dockerCause": "exec-failed", "dockerReason": "command-not-in-container"},
            ),
            (
                'level=error msg="copy stream failed" error="reading from a closed fifo" stream=stdout',
                "warn", "Docker log stream copy failed",
                {"dockerCause": "copy-stream-failed", "dockerReason": "exec-never-started"},
            ),
        )
        for text, level, message, expected in cases:
            entry = {"_SYSTEMD_UNIT": "docker.service", "SYSLOG_IDENTIFIER": "dockerd", "MESSAGE": text}
            receipt = host.journal_diagnostic_receipt(entry, "next-vibe-app")
            self.assertEqual(receipt[:2], (level, message))
            self.assertEqual({key: receipt[2].get(key) for key in expected}, expected)
            self.assertNotIn("secret", json.dumps(receipt))

    def test_docker_top_misaligned_pid_has_a_bounded_reason(self):
        message = (
            'level=error msg="Handler for GET /containers/{name:.*}/top returned error" '
            'error-response="Unexpected pid \'secret\': strconv.Atoi: parsing \\"secret\\": invalid syntax"'
        )
        entry = {"_SYSTEMD_UNIT": "docker.service", "MESSAGE": message}
        receipt = host.journal_diagnostic_receipt(entry, "app")
        self.assertEqual(receipt[:2], ("error", "Docker daemon error"))
        self.assertEqual(receipt[2]["dockerReason"], "top-format-invalid-pid")
        self.assertNotIn("secret", json.dumps(receipt))
        entry["MESSAGE"] = message.replace("/top returned", "/stats returned")
        self.assertNotIn("dockerReason", host.journal_diagnostic_receipt(entry, "app")[2])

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

    def test_admission_probe_writer_close_remains_reportable(self):
        event = {
            "logger": "http.handlers.reverse_proxy",
            "level": "warn",
            "msg": "aborting with incomplete response",
            "error": "writing: stream closed",
            "upstream": "127.0.0.1:19381",
            "request": {
                "remote_ip": "203.0.113.10",
                "proto": "HTTP/2.0",
                "host": "example.test",
                "uri": "/_ha/admit",
            },
        }
        level, _, evidence, _ = host.runtime_diagnostic_receipt(
            "caddy", json.dumps(event), "example.test",
        )
        self.assertEqual(level, "warn")
        self.assertNotIn("downstreamWriterClosed", evidence)

    def assert_archived_navigation_hops(
        self, public_error, public_phase, *, split=False, relay_first=False, fresh_lane=None,
    ):
        edge_id = "11111111-1111-4111-8111-111111111111"
        timestamp = "2026-12-16T07:44:16Z"
        headers = {"X-Vibe-Edge-Request-Id": [edge_id], "Cookie": ["private-cookie"]}
        upstream = "127.0.0.1:19381"
        target_class = "origin-loopback"
        uri = "/en-US/threads/private/example-thread?token=sample"
        if fresh_lane:
            upstream = "{http.vars.edge_" + fresh_lane + "_lane}"
            target_class = "selected-loopback"
            uri = "/ws/events?token=sample"
        else:
            headers.update({
                "Sec-Fetch-Dest": ["document"],
                "Sec-Fetch-Mode": ["navigate"],
                "Sec-Fetch-User": ["?1"],
            })
        public = {
            "logger": "http.handlers.reverse_proxy",
            "level": "warn",
            "msg": "aborting with incomplete response",
            "error": public_error,
            "upstream": upstream,
            "request": {
                "remote_ip": "203.0.113.10",
                "proto": "HTTP/2.0",
                "host": "example.test",
                "method": "GET",
                "uri": uri,
                "headers": headers,
            },
        }
        origin = {
            **public,
            "error": "reading: context canceled",
            "upstream": "203.0.113.20:3000",
            "request": {**public["request"], "remote_ip": "127.0.0.1"},
        }
        broken_origin = {
            **origin,
            "error": "reading: unexpected EOF",
        }
        broken_relay = {
            **origin,
            "error": "writing: write tcp 127.0.0.1:19381->127.0.0.1:40000: write: broken pipe",
        }
        unmatched_relay = {
            **broken_relay,
            "request": {
                **broken_relay["request"],
                "headers": {"X-Vibe-Edge-Request-Id": ["22222222-2222-4222-8222-222222222222"]},
            },
        }
        if relay_first:
            batches = [(broken_relay,), (public, origin, broken_origin, unmatched_relay)]
        elif split:
            batches = [(public,), (broken_relay, origin, broken_origin, unmatched_relay)]
        else:
            batches = [(broken_relay, public, origin, broken_origin, unmatched_relay)]
        with closing(sqlite3.connect(":memory:")) as db:
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            for start, batch in enumerate([*batches, ()], 1):
                proc = MagicMock()
                proc.stdout = io.StringIO(
                    "".join(f"{timestamp} {json.dumps(event)}\n" for event in batch)
                )
                proc.stderr = io.StringIO()
                proc.wait.return_value = 0
                with mock_container_logs(proc):
                    host.collect_logs(
                        db, "caddy", start, start + 1, "caddy",
                        {"node": "s2", "domain": "example.test"},
                    )
                db.commit()
                if relay_first and start == 1:
                    self.assertEqual(db.execute("SELECT COUNT(*) FROM reports").fetchone()[0], 0)
            lines = db.execute("SELECT line FROM lines ORDER BY rowid").fetchall()
            reports = db.execute("SELECT payload FROM reports").fetchall()
        self.assertEqual(len(lines), 5)
        self.assertEqual(len(reports), 2)
        self.assertEqual([json.loads(row[0])["level"] for row in lines], ["info", "info", "info", "warn", "warn"])
        records = [json.loads(row[0])["hostRuntimeReceipt"] for row in lines]
        if split and not relay_first:
            records[0], records[1] = records[1], records[0]
        self.assertEqual(
            [(r["edgeRequestId"], r["edgeHop"], r["responsePhase"], r["targetClass"]) for r in records],
            [
                (edge_id, "internal-loopback", "writing", "app-origin"),
                (edge_id, "public-edge", public_phase, target_class),
                (edge_id, "internal-loopback", "reading", "app-origin"),
                (edge_id, "internal-loopback", "reading", "app-origin"),
                ("22222222-2222-4222-8222-222222222222", "internal-loopback", "writing", "app-origin"),
            ],
        )
        for record in records[:-1]:
            if fresh_lane:
                self.assertEqual(record["requestClass"], "websocket")
                self.assertNotIn("requestTrigger", record)
            else:
                self.assertEqual(record["requestTrigger"], "user-activated-navigation")
        self.assertCountEqual(
            [json.loads(row[0])["message"] for row in reports],
            ["Caddy incomplete response (eof)", "Caddy incomplete response (broken pipe)"],
        )
        for private in ("example-thread", "private-cookie", "203.0.113.", "token=sample"):
            self.assertNotIn(private, json.dumps([records, reports]))

    def test_postgres_log_prefix_records_sqlstate_without_verbose_logging(self):
        examples = (
            ("42703", "column private_column does not exist", "undefined column"),
            ("25P02", "current transaction is aborted", "aborted transaction"),
        )
        for state, error, expected in examples:
            with self.subTest(state=state):
                line = (
                    f"2026-12-13 13:06:07.000 UTC [416] sqlstate={state} "
                    f"account@db/[local] app=psql ERROR: {error}"
                )
                self.assertEqual(
                    host.runtime_diagnostic_receipt("postgres", line, "example.test"),
                    (
                        "error",
                        f"PostgreSQL ERROR: {expected}",
                        {
                            "postgresApplication": "psql",
                            "postgresSqlstate": state,
                            **({"postgresColumnContext": "reference", "postgresBackendPid": 416} if state == "42703" else {}),
                        },
                        None,
                    ),
                )

    def test_postgres_undefined_column_context_without_sqlstate(self):
        for message, context in (
            ('column "private.field" does not exist', "reference"),
            ('column private_alias."private.field" does not exist', "qualified-reference"),
            ('column "private_field" of relation "private_relation" does not exist', "relation-target"),
        ):
            with self.subTest(context=context):
                line = f"2026-12-13 13:06:07.000 UTC [416] account@db/[local] app=psql ERROR: {message}"
                level, summary, details, _ = host.runtime_diagnostic_receipt(
                    "postgres", line, "example.test"
                )
                self.assertEqual((level, summary), ("error", "PostgreSQL ERROR: undefined column"))
                self.assertEqual(
                    details, {"postgresApplication": "psql", "postgresColumnContext": context, "postgresBackendPid": 416}
                )
                self.assertNotIn("private", json.dumps(details))

    def test_generic_node_warning_receipts_keep_a_bounded_runtime_code(self):
        domain = "example.test"
        sdk = "[05:04:58.912] (node:12) [AISDK_UNSUPPORTED_OPTIONS] Warning: private"
        self.assertEqual(
            host.runtime_diagnostic_receipt("app", sdk, domain),
            (
                "warn",
                "Node runtime warning",
                {
                    "nodeWarningCode": "AISDK_UNSUPPORTED_OPTIONS",
                    "nodeWarningKind": "Warning",
                },
                None,
            ),
        )
        unrecognized = "(node:12) [PRIVATE] UnrecognizedWarning: sensitive"
        self.assertEqual(
            host.runtime_diagnostic_receipt("app", unrecognized, domain),
            (
                "warn",
                "Node runtime warning",
                {"nodeWarningKind": "other"},
                None,
            ),
        )

    def test_node_deprecation_receipts_distinguish_missing_and_unlisted_codes(self):
        domain = "example.test"
        line = "(node:12) DeprecationWarning: sensitive runtime message"
        self.assertEqual(
            host.runtime_diagnostic_receipt("app", line, domain),
            (
                "warn",
                "Node runtime warning",
                {
                    "nodeWarningKind": "DeprecationWarning",
                    "nodeWarningCodeState": "missing",
                },
                None,
            ),
        )
        code = "AISDK_DEP_PROVIDER_vendor_002Eexample__longProviderSpecificSetting"
        prefix = f"(node:12) [{code}] DeprecationWarning:"
        first = host.runtime_diagnostic_receipt("app", f"{prefix} test secret", domain)
        second = host.runtime_diagnostic_receipt("app", f"{prefix} other secret", domain)
        self.assertEqual(first, second)
        level, message, receipt, _ = first
        self.assertEqual((level, message), ("warn", "Node runtime warning"))
        self.assertEqual(receipt["nodeWarningKind"], "DeprecationWarning")
        self.assertEqual(receipt["nodeWarningCodeState"], "unlisted")
        self.assertEqual(receipt["nodeWarningFamily"], "ai-sdk")
        self.assertRegex(receipt["nodeWarningCodeDigest"], r"^[0-9a-f]{16}$")
        self.assertNotIn(code, repr(first))
        self.assertNotIn("secret", repr(first))
        no_code_sdk = "(node:12) DeprecationWarning: AI SDK Warning (vendor / model): private"
        self.assertEqual(
            host.runtime_diagnostic_receipt("app", no_code_sdk, domain)[2],
            {
                "nodeWarningKind": "DeprecationWarning",
                "nodeWarningCodeState": "missing",
                "nodeWarningFamily": "ai-sdk",
            },
        )

    def test_container_diagnostics_keep_severity_and_only_send_bounded_labels(self):
        domain = "example.test"
        pg = "2026-12-11 13:58:46.001 UTC [415] account@db/[local] app=psql ERROR:  column private_field does not exist"
        self.assertEqual(
            host.runtime_diagnostic("postgres", pg, domain),
            ("error", "PostgreSQL ERROR: undefined column"),
        )
        self.assertIsNone(
            host.runtime_diagnostic(
                "postgres", "[415] STATEMENT: SELECT 'ERROR: private'", domain
            )
        )
        self.assertIsNone(
            host.runtime_diagnostic(
                "app", "[AI Stream] Provider emitted error part", domain
            )
        )
        node = "[05:04:58.912] (node:12) [AISDK_DEP_IMAGE_CONTENT_PART] DeprecationWarning: private"
        self.assertEqual(host.runtime_diagnostic("app", node, domain)[0], "warn")
        self.assertEqual(
            host.runtime_diagnostic(
                "app", "⚠️ Docker unavailable (continuing without managed DB)", domain
            )[0],
            "warn",
        )
        warning = {
            "level": "warn",
            "msg": "aborting with incomplete response",
            "request": {"host": domain},
            "error": "broken pipe at private",
        }
        self.assertEqual(
            host.runtime_diagnostic("caddy", json.dumps(warning), domain),
            ("warn", "Caddy incomplete response (broken pipe)"),
        )
        warning["request"]["host"] = "elsewhere.example"
        self.assertIsNone(host.runtime_diagnostic("caddy", json.dumps(warning), domain))
        alt_svc = {
            "level": "error",
            "logger": "http.log",
            "msg": "setting HTTP/3 Alt-Svc header",
            "error": "no port could be advertised for private-server",
        }
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(alt_svc), domain),
            (
                "error",
                "Caddy HTTP/3 Alt-Svc header",
                {"altSvcCause": "no-advertised-port"},
                None,
            ),
        )
        invalid = "Error: The Server Reference ID did not match the expected format. Received private."
        self.assertEqual(
            host.runtime_diagnostic("app", invalid, domain),
            ("error", "App renderer rejected an invalid server reference"),
        )
        ocsp = {"level": "warn", "msg": "stapling OCSP", "identifiers": ["other.test"]}
        self.assertIsNone(host.runtime_diagnostic("caddy", json.dumps(ocsp), domain))
        ocsp["identifiers"].append("edge.example.test")
        self.assertEqual(
            host.runtime_diagnostic("caddy", json.dumps(ocsp), domain),
            ("warn", "Caddy OCSP stapling"),
        )
        access = {
            "level": "error",
            "logger": edge.FAILURE_LOGGER,
            "msg": "handled request",
            "status": 503,
            "edge_phase": "peer-relay",
        }
        self.assertIsNone(host.runtime_diagnostic("caddy", json.dumps(access), domain))
        access.update(edge_phase="readiness", edge_path="/_ha/admit")
        self.assertEqual(
            host.runtime_diagnostic("caddy", json.dumps(access), domain),
            ("error", "Caddy admission returned HTTP 503"),
        )
        access["logger"] = "http.log.access.writes"
        self.assertIsNone(host.runtime_diagnostic("caddy", json.dumps(access), domain))

    def test_tls_renewal_diagnostics_filter_other_domains_and_label_own_domain(self):
        domain = "example.test"
        other_retry = {
            "level": "error",
            "logger": "tls.renew",
            "msg": "will retry",
            "error": "[other.example] Renew: [other.example] creating new order: HTTP 503",
        }
        other_job = {
            "level": "error",
            "logger": "tls",
            "msg": "job failed",
            "error": "www.other.example: renewing certificate: context canceled (order=https://ca.example/order/secret)",
        }
        other_alpn = {
            "level": "error",
            "logger": "tls",
            "msg": "tls-alpn challenge",
            "server_name": "other.example",
            "error": "no information found to solve challenge for identifier: other.example",
        }
        other_alpn_err_only = {
            "level": "error",
            "logger": "tls",
            "msg": "tls-alpn challenge",
            "error": "no information found to solve challenge for identifier: sub.other.example",
        }
        self.assertIsNone(host.runtime_diagnostic("caddy", json.dumps(other_retry), domain))
        self.assertIsNone(host.runtime_diagnostic("caddy", json.dumps(other_job), domain))
        self.assertIsNone(host.runtime_diagnostic("caddy", json.dumps(other_alpn), domain))
        self.assertIsNone(
            host.runtime_diagnostic("caddy", json.dumps(other_alpn_err_only), domain)
        )

        own_alpn = {
            "level": "error",
            "logger": "tls",
            "msg": "tls-alpn challenge",
            "server_name": "www.example.test",
            "error": "no information found to solve challenge for identifier: www.example.test",
        }
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(own_alpn), domain),
            ("error", "Caddy TLS-ALPN challenge", {}, None),
        )

        own_retry = {
            "level": "error",
            "logger": "tls.renew",
            "msg": "will retry",
            "error": "[example.test] Renew: [example.test] creating new order: HTTP 503",
        }
        own_job = {
            "level": "error",
            "logger": "tls",
            "msg": "job failed",
            "error": "s2.example.test: renewing certificate: context canceled (order=https://ca.example/order/secret)",
        }
        http_retry = {
            "level": "warn",
            "msg": "HTTP request failed; retrying",
            "url": "https://acme-v02.api.letsencrypt.org/acme/authz-v3/secret?token=secret",
            "error": "context canceled",
        }
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(own_retry), domain),
            ("error", "Caddy certificate renewal failed",
             {"caddyCause": "certificate-renewal-retrying", "acmeSite": "apex", "certificateName": domain}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(own_job), domain),
            ("error", "Caddy certificate job failed",
             {"caddyCause": "certificate-job-failed", "acmeSite": "origin"}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(http_retry), domain),
            (
                "warn",
                "Caddy certificate authority request retried",
                {
                    "caddyCause": "http-client-retrying",
                    "acmeIssuer": "letsencrypt",
                    "acmePhase": "authorization",
                    "httpRetryFailure": "canceled",
                },
                None,
            ),
        )
        http_retry["url"] = "https://acme-v02.api.letsencrypt.org@ca.example/authz/secret"
        http_retry["error"] = "performing request: dial tcp: lookup ca.example: no such host"
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(http_retry), domain),
            (
                "warn",
                "Caddy certificate authority request retried",
                {"caddyCause": "http-client-retrying", "httpRetryFailure": "dns"},
                None,
            ),
        )

    def test_unknown_caddy_message_names_its_logger_only(self):
        domain = "example.test"
        unknown = {
            "level": "error",
            "logger": "http.handlers.reverse_proxy",
            "msg": "some new failure for s2.example.test",
            "error": "secret detail",
        }
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(unknown), domain),
            ("error", "Caddy message from http.handlers.reverse_proxy",
             {"caddyLogger": "http.handlers.reverse_proxy"}, None),
        )
        unknown["logger"] = "Bad Logger/../x"
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(unknown), domain),
            ("error", "Caddy message without a known source", {}, None),
        )
        unknown.update(logger="docker-proxy", msg="Container is not in same network as caddy")
        self.assertEqual(
            host.runtime_diagnostic("caddy", json.dumps(unknown), domain),
            ("error", "Caddy message from docker-proxy: Container is not in same network as caddy"),
        )

    def test_another_applications_failed_error_page_stays_out(self):
        self.assertIsNone(host.runtime_diagnostic("caddy", json.dumps({
            "level": "error", "logger": "http.log.error", "msg": "error handling handler error",
            "first_error": {"msg": "eof", "request": {"host": "other.example"}}}), "example.test"))

    def test_a_failed_request_is_grouped_by_what_happened(self):
        request = {"level": "error", "logger": "http.log.error.site_failures", "status": 502,
                   "request": {"host": "example.test", "uri": "/secret"}}
        for event, expected in (
            ({"msg": "dial tcp 192.0.2.9:3000: connect: connection refused"},
             ("error", "Caddy request failed without an error page",
              {"requestError": "connection-refused", "httpStatus": "502"}, None)),
            ({"msg": "error handling handler error", "error": "writing: write tcp 192.0.2.9:443: broken pipe",
              "first_error": {"msg": "no upstreams available", "status": 503}},
             ("error", "Caddy could not deliver its own error page",
              {"requestError": "no-upstream-available", "httpStatus": "503"}, None)),
        ):
            with self.subTest(message=event["msg"]):
                receipt = host.runtime_diagnostic_receipt(
                    "caddy", json.dumps({**request, **event}), "example.test")
                self.assertEqual(receipt, expected)
                self.assertNotIn("192.0.2.9", json.dumps(receipt))

    def test_listener_warning_reports_port_and_generated_server_label(self):
        only_http = {
            "level": "warn",
            "msg": "server is listening only on the HTTP port, so no automatic HTTPS will be applied to this server",
            "server_name": "srv12",
            "http_port": 80,
        }
        skipped_http3 = {
            "level": "warn",
            "msg": "HTTP/3 skipped because it requires TLS",
            "addr": "203.0.113.25:19381",
        }
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(only_http), "example.test"),
            ("warn", "Caddy HTTP-only listener", {"listenerPort": "80", "listenerServer": "srv12"}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(skipped_http3), "example.test"),
            ("warn", "Caddy HTTP/3 listener configuration", {"listenerPort": "19381"}, None),
        )

    def test_render_shed_of_a_hosting_network_is_counted_by_the_app_and_a_residential_one_stays_an_error(self):
        domain = "example.test"
        shed = {
            "level": "error",
            "logger": edge.FAILURE_LOGGER,
            "msg": "handled request",
            "status": 503,
            "edge_phase": "peer-relay",
            "edge_path": "/en-GB/story",
            "surface": None,
            "upstream": "127.0.0.1",
            "upstream_readiness": "v1-anonymous-render-capacity",
            "edge_request_id": "22222222-2222-4222-8222-222222222222",
        }
        residential = {**shed, "upstream_readiness_detail": "renderer-capacity-network"}
        self.assertEqual(
            host.runtime_diagnostic("caddy", json.dumps(residential), domain),
            ("error", "Caddy application capacity returned HTTP 503"),
        )
        hosting = {**shed, "upstream_readiness_detail": "renderer-capacity-network-hosting"}
        self.assertIsNone(host.runtime_diagnostic("caddy", json.dumps(hosting), domain))
        self.assertIsNone(host.runtime_diagnostic_receipt("caddy", json.dumps(hosting), domain))
        # The node cap and an unknown detail never count as hosting.
        for detail in ("renderer-capacity-total", "renderer-capacity-network-hosting-x", ""):
            event = {**shed, "upstream_readiness_detail": detail}
            self.assertEqual(
                host.runtime_diagnostic("caddy", json.dumps(event), domain),
                ("error", "Caddy application capacity returned HTTP 503"),
            )
        # The edge reporter never reported app-counted sheds.
        self.assertFalse(edge.is_hosting_shed(residential))
        self.assertTrue(edge.is_hosting_shed(hosting))

    def test_app_handled_5xx_outcomes_are_not_re_reported_as_edge_outages(self):
        domain = "example.test"
        base = {
            "level": "error",
            "logger": edge.FAILURE_LOGGER,
            "msg": "handled request",
            "edge_phase": "local-first-selection",
            "edge_path": "/api/fr-FR/v1/images/edits",
            "edge_method": "POST",
            "surface": "api",
            "upstream": "127.0.0.1",
            "edge_request_id": "9cff28ba-7bb5-451b-b5d1-b31c18438500",
        }
        for status, readiness in (
            (502, "v1-external-service-error"),
            (500, "v1-external-service-error"),
            (503, "v1-provider-account-hold"),
        ):
            event = {**base, "status": status, "upstream_readiness": readiness}
            self.assertTrue(edge.is_app_handled_outcome(event))
            self.assertIsNone(
                host.runtime_diagnostic("caddy", json.dumps(event), domain)
            )
            self.assertIsNone(
                host.runtime_diagnostic_receipt("caddy", json.dumps(event), domain)
            )
        # Unmarked 502 stays a reportable edge failure.
        unmarked = {**base, "status": 502, "upstream_readiness": ""}
        self.assertFalse(edge.is_app_handled_outcome(unmarked))
        self.assertTrue(edge.is_reportable_failure(unmarked))

    def test_relayed_readiness_is_reported_as_a_probe_failure(self):
        probe = {
            "level": "error",
            "logger": edge.FAILURE_LOGGER,
            "msg": "handled request",
            "status": 503,
            "edge_phase": "peer-relay",
            "edge_path": "/_ha/ready",
            "edge_method": "GET",
            "upstream_readiness": "v1-renderer-unavailable",
            "upstream_readiness_detail": "renderer-deadline",
        }
        self.assertFalse(edge.is_reportable_failure(probe))
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(probe), "example.test"),
            ("error", "Caddy health or drain check returned HTTP 503", {
                "edgePhase": "peer-relay",
                "edgePath": "/_ha/ready",
                "edgeMethod": "GET",
                "upstreamReadiness": "v1-renderer-unavailable",
                "upstreamReadinessDetail": "renderer-deadline",
            }, None),
        )
        self.assertTrue(edge.is_reportable_failure({**probe, "edge_path": "/api/en-US/chat"}))
        self.assertTrue(edge.is_reportable_failure({**probe, "edge_path": "/_ha/admit"}))

    def test_drained_scheduled_admission_health_keeps_error_severity_and_receipts(self):
        domain = "example.test"
        drained_health = {
            "level": "error",
            "logger": edge.FAILURE_LOGGER,
            "msg": "handled request",
            "status": 503,
            "edge_phase": "drained-peer-admission",
            "edge_path": "/_ha/admit",
            "surface": "ha-admission-health",
            "upstream": None,
            "upstream_readiness": "",
            "edge_request_id": "11111111-1111-4111-8111-111111111111",
        }
        # Only scheduled health checks against an active drain marker stay out of reports.
        self.assertEqual(
            host.runtime_diagnostic("caddy", json.dumps(drained_health), domain),
            ("error", "Caddy admission returned HTTP 503"),
        )

        # Real admission/drain/readiness/500 failures MUST stay error and retain bounded receipts.
        drained_selection = {**drained_health, "surface": None}
        self.assertEqual(
            host.runtime_diagnostic("caddy", json.dumps(drained_selection), domain),
            ("error", "Caddy admission returned HTTP 503"),
        )
        drained_user = {**drained_health, "surface": "api", "edge_path": "/api/en-US/chat"}
        self.assertEqual(
            host.runtime_diagnostic("caddy", json.dumps(drained_user), domain),
            ("error", "Caddy health or drain check returned HTTP 503"),
        )
        undrained_health_fail = {
            **drained_health,
            "edge_phase": "peer-relay",
            "upstream": "127.0.0.1",
            "upstream_readiness": "v1-db-unavailable",
            "upstream_readiness_detail": "db-query-ECONNRESET",
        }
        self.assertEqual(
            host.runtime_diagnostic("caddy", json.dumps(undrained_health_fail), domain),
            ("error", "Caddy admission returned HTTP 503"),
        )
        receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(undrained_health_fail), domain)
        self.assertEqual(receipt[2]["upstreamReadinessDetail"], "db-query-ECONNRESET")
        undrained_health_fail["upstream_readiness_detail"] = "db query for secret"
        receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(undrained_health_fail), domain)
        self.assertNotIn("upstreamReadinessDetail", receipt[2])

        readiness_steal = {
            "level": "error",
            "logger": edge.FAILURE_LOGGER,
            "msg": "handled request",
            "status": 503,
            "edge_phase": "readiness",
            "edge_path": "/_ha/ready",
            "upstream_readiness": "v1-renderer-cpu-steal",
            "upstream_readiness_detail": "renderer-deadline-cpu-steal-63pct-850ms",
            "edge_request_id": "22222222-2222-4222-8222-222222222222",
        }
        readiness_stall = {
            **readiness_steal,
            "upstream_readiness": "v1-renderer-unavailable",
            "upstream_readiness_detail": "renderer-deadline-cpu-steal-163pct-850ms",
            "edge_request_id": "33333333-3333-4333-8333-333333333333",
        }
        app_500 = {
            "level": "error",
            "logger": edge.FAILURE_LOGGER,
            "msg": "handled request",
            "status": 500,
            "edge_phase": "local-first-selection",
            "surface": "api",
            "edge_path": "/api/en-US/vibe/agent/text-to-speech?secret=1",
            "edge_request_id": "44444444-4444-4444-8444-444444444444",
        }
        last_drained = {
            **drained_health,
            "edge_request_id": "55555555-5555-4555-8555-555555555555",
        }
        proc = MagicMock()
        proc.stderr = io.StringIO(
            f"2026-12-13T02:09:26Z {json.dumps(last_drained)}\n"
            f"2026-12-13T02:09:24Z {json.dumps(drained_health)}\n"
            f"2026-12-13T02:00:06Z {json.dumps(readiness_steal)}\n"
            f"2026-12-13T00:44:02Z {json.dumps(readiness_stall)}\n"
            f"2026-12-13T00:03:54Z {json.dumps(app_500)}\n"
        )
        proc.stdout = io.StringIO()
        proc.wait.return_value = 0
        with closing(sqlite3.connect(":memory:")) as db, mock_container_logs(proc):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_logs(
                db, "caddy", 1, 2, "caddy", {"node": "s2", "domain": domain}
            )
            reports = [
                json.loads(row[0])
                for row in db.execute("SELECT payload FROM reports ORDER BY id").fetchall()
            ]
        self.assertEqual(len(reports), 4)
        by_path_readiness = {
            (r["message"], r["metadata"][0]["hostRuntimeReceipt"].get("upstreamReadiness")): r
            for r in reports
        }
        steal_report = by_path_readiness[
            ("HA app readiness: renderer paused by host CPU steal", "v1-renderer-cpu-steal")
        ]
        # A health probe that met a steal-paused renderer joins the readiness
        # steal group at warning level; it is not a user request.
        self.assertEqual(steal_report["level"], "warn")
        steal_meta = steal_report["metadata"][0]
        self.assertEqual(steal_meta["hostRuntimeReceipt"]["edgePhase"], "readiness")
        self.assertEqual(steal_meta["hostRuntimeReceipt"]["edgePath"], "/_ha/ready")
        self.assertEqual(steal_meta["hostRuntimeReceipt"]["upstreamReadinessDetail"], "renderer-deadline-cpu-steal-63pct-850ms")
        self.assertEqual(
            steal_meta["edgeRequestIds"], "22222222-2222-4222-8222-222222222222"
        )
        stall_meta = by_path_readiness[
            ("Caddy health or drain check returned HTTP 503", "v1-renderer-unavailable")
        ]["metadata"][0]
        self.assertNotIn("upstreamReadinessDetail", stall_meta["hostRuntimeReceipt"])
        self.assertEqual(
            stall_meta["edgeRequestIds"], "33333333-3333-4333-8333-333333333333"
        )
        app_meta = by_path_readiness[("Caddy request returned HTTP 500", None)][
            "metadata"
        ][0]
        self.assertEqual(app_meta["hostRuntimeReceipt"]["edgePath"], "/api/en-US/vibe/agent/text-to-speech")
        self.assertEqual(app_meta["hostRuntimeReceipt"]["surface"], "api")
        self.assertEqual(
            app_meta["edgeRequestIds"], "44444444-4444-4444-8444-444444444444"
        )
        self.assertNotIn("secret", json.dumps(reports))
        drained_report = by_path_readiness[("Caddy admission returned HTTP 503", None)]
        self.assertEqual(drained_report["level"], "error")
        self.assertEqual(drained_report["metadata"][0]["occurrences"], 2)
        self.assertEqual(drained_report["metadata"][0]["hostRuntimeReceipt"]["edgePhase"], "drained-peer-admission")
        self.assertEqual(
            drained_report["metadata"][0]["hostRuntimeReceipt"]["latestEdgeRequestId"],
            last_drained["edge_request_id"],
        )
        self.assertIsNone(host.sanitize_edge_path("/api/en-US/contacts/private-name"))
        self.assertIsNone(host.sanitize_edge_path("/en-US/threads/private/shortslug"))

    def test_incomplete_response_retains_warn_severity_and_bounded_hop_attribution(self):
        domain = "example.test"
        wav_client = {
            "level": "warn",
            "logger": "http.handlers.reverse_proxy",
            "msg": "aborting with incomplete response",
            "upstream": "127.0.0.1:19382",
            "error": "writing: http2: stream closed",
            "request": {
                "remote_ip": "198.51.100.25",
                "proto": "HTTP/2.0",
                "method": "GET",
                "host": domain,
                "uri": "/api/en-GLOBAL/vibe/agent/chat/threads/files/private-thread/private.wav?token=secret",
                "headers": {
                    "Range": ["bytes=0-"],
                    "Sec-Fetch-Dest": ["audio"],
                    "Cookie": ["session=secret"],
                },
            },
        }
        loopback_echo = {
            "level": "warn",
            "logger": "http.handlers.reverse_proxy",
            "msg": "aborting with incomplete response",
            "upstream": "203.0.113.10:443",
            "error": "writing: write tcp 127.0.0.1:19382->127.0.0.1:40000: write: broken pipe",
            "request": {
                "remote_ip": "127.0.0.1",
                "proto": "HTTP/1.1",
                "method": "GET",
                "host": domain,
                "uri": "/api/en-GLOBAL/vibe/agent/chat/threads/files/private-thread/private.wav",
                "headers": {"Range": ["bytes=0-"], "X-Ha-Relay": ["1"]},
            },
        }
        admit_cancel = {
            "level": "warn",
            "logger": "http.handlers.reverse_proxy",
            "msg": "aborting with incomplete response",
            "upstream": "203.0.113.10:443",
            "error": "reading: context canceled",
            "request": {
                "remote_ip": "127.0.0.1",
                "proto": "HTTP/1.1",
                "method": "GET",
                "host": domain,
                "uri": "/_ha/admit",
                "headers": {"X-Ha-Relay": ["1"]},
            },
        }
        receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(wav_client), domain)
        self.assertEqual(
            receipt,
            (
                "info",
                "Caddy incomplete response (stream closed)",
                {
                    "responsePhase": "writing",
                    "targetClass": "peer-loopback",
                    "httpProtocol": "HTTP/2.0",
                    "edgeHop": "public-edge",
                    "requestClass": "media-range",
                    "clientBuild": "none",
                    "clientClass": "none",
                },
                None,
            ),
        )
        loop_receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(loopback_echo), domain)
        self.assertEqual(
            loop_receipt,
            (
                "warn",
                "Caddy incomplete response (broken pipe)",
                {
                    "responsePhase": "writing",
                    "downstreamWriterClosed": True,
                    "targetClass": "peer-edge",
                    "httpProtocol": "HTTP/1.1",
                    "edgeHop": "internal-loopback",
                    "requestClass": "media-range",
                    "clientBuild": "none",
                    "clientClass": "none",
                },
                None,
            ),
        )
        admit_receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(admit_cancel), domain)
        self.assertEqual(
            admit_receipt,
            (
                "warn",
                "Caddy incomplete response (context canceled)",
                {
                    "responsePhase": "reading",
                    "targetClass": "peer-edge",
                    "httpProtocol": "HTTP/1.1",
                    "edgeHop": "internal-loopback",
                    "requestClass": "admission-probe",
                    "clientBuild": "none",
                    "clientClass": "none",
                },
                None,
            ),
        )
        serialized = json.dumps([receipt, loop_receipt, admit_receipt])
        for private in ("198.51.100.25", "203.0.113.10", "private-thread", "secret"):
            self.assertNotIn(private, serialized)

        edge_id = "55555555-5555-4555-8555-555555555555"
        request = wav_client["request"]
        request["uri"] = "/en-US/threads/private/private-thread"
        request["headers"] = {"Rsc": ["1"], "X-Vibe-Edge-Request-Id": [edge_id]}
        receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(wav_client), domain)
        self.assertEqual(receipt[2]["requestClass"], "rsc-navigation")
        self.assertEqual(receipt[2]["pageSection"], "chat")
        self.assertEqual(receipt[2]["clientBuild"], "none")
        request["headers"]["X-Deployment-Id"] = ["7317F56f1f9867982d9df2f1ed2968ff3e031400"]
        receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(wav_client), domain)
        self.assertEqual(receipt[2]["clientBuild"], "none")
        request["headers"]["X-Deployment-Id"] = ["7317f56f1f9867982d9df2f1ed2968ff3e031400"]
        wav_client["duration"] = 0.058
        receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(wav_client), domain)
        self.assertEqual(receipt[2]["clientBuild"], "7317f56f1f")
        self.assertEqual(receipt[2]["durationBucket"], "under-100ms")
        wav_client["duration"] = 0.8
        receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(wav_client), domain)
        self.assertEqual(receipt[2]["durationBucket"], "over-500ms")
        del wav_client["duration"]
        del request["headers"]["X-Deployment-Id"]
        self.assertNotIn("private-thread", json.dumps(receipt))
        self.assertEqual(receipt[3], edge_id)
        for remote, expected_hop in (
            ("::ffff:127.0.0.1", "internal-loopback"),
            ("127.0.0.2", "internal-loopback"),
            ("not-an-address", None),
            (None, None),
        ):
            event = {**wav_client, "request": {**request, "remote_ip": remote}}
            writer = host.runtime_diagnostic_receipt("caddy", json.dumps(event), domain)
            self.assertEqual(writer[0], "warn")
            self.assertEqual(writer[2].get("edgeHop"), expected_hop)
            if expected_hop is None:
                event["error"] = "reading: context canceled"
                reader = host.runtime_diagnostic_receipt("caddy", json.dumps(event), domain)
                self.assertEqual(reader[0], "warn")
        request["headers"]["Next-Router-Segment-Prefetch"] = ["/_tree"]
        request["headers"]["X-Vibe-Edge-Request-Id"] = [edge_id + "\n"]
        receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(wav_client), domain)
        self.assertEqual(receipt[2]["requestClass"], "rsc-prefetch")
        self.assertIsNone(receipt[3])
        request["uri"] = "/en-US/private-section/identifier?token=secret"
        receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(wav_client), domain)
        self.assertEqual(receipt[2]["pageSection"], "other")
        for private in ("private-section", "identifier", "secret"):
            self.assertNotIn(private, json.dumps(receipt))

        client_disconnected = {
            **wav_client,
            "error": "writing: client disconnected",
            "request": {
                "remote_ip": "198.51.100.25",
                "proto": "HTTP/2.0",
                "method": "GET",
                "host": domain,
                "uri": "/en-US/story",
                "headers": {},
            },
        }
        dc_receipt = host.runtime_diagnostic_receipt(
            "caddy", json.dumps(client_disconnected), domain
        )
        self.assertEqual(
            dc_receipt,
            (
                "info",
                "Caddy incomplete response (client disconnected)",
                {
                    "responsePhase": "writing",
                    "targetClass": "peer-loopback",
                    "httpProtocol": "HTTP/2.0",
                    "edgeHop": "public-edge",
                    "requestClass": "page",
                    "clientBuild": "none",
                    "clientClass": "none",
                    "pageSection": "story",
                },
                None,
            ),
        )
        browser = {
            **client_disconnected,
            "request": {
                **client_disconnected["request"],
                "headers": {
                    "User-Agent": ["Mozilla/5.0 (X11; Linux x86_64) Chrome/158.0"],
                    "X-Vibe-Edge-Request-Id": ["66666666-6666-4666-8666-666666666666"],
                },
            },
        }
        bot = {
            **client_disconnected,
            "request": {
                **client_disconnected["request"],
                "headers": {"User-Agent": ["PeerPushBot/1.0 (+https://peerpush.com)"]},
            },
        }
        browser_receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(browser), domain)
        self.assertEqual(browser_receipt[2]["clientClass"], "browser")
        # One report per aborted request: the id joins the app's own receipt.
        self.assertEqual(
            browser_receipt[2]["edgeRequestId"], "66666666-6666-4666-8666-666666666666"
        )
        self.assertEqual(browser_receipt[3], "66666666-6666-4666-8666-666666666666")
        bot_receipt = host.runtime_diagnostic_receipt("caddy", json.dumps(bot), domain)
        self.assertEqual(bot_receipt[2]["clientClass"], "automated")
        self.assertNotIn("peerpush", json.dumps(bot_receipt))

        timed_out = {
            **client_disconnected,
            "error": "writing: write tcp 172.18.0.2:443->198.51.100.25:17959: write: connection timed out",
        }
        timeout_receipt = host.runtime_diagnostic_receipt(
            "caddy", json.dumps(timed_out), domain
        )
        # The public client stopped acknowledging the response: its network.
        self.assertEqual(timeout_receipt[0], "info")
        self.assertEqual(timeout_receipt[1], "Caddy incomplete response (timeout)")
        self.assertNotIn("198.51.100.25", json.dumps(timeout_receipt))
        for reason in ("broken pipe", "connection reset by peer", "connection timed out"):
            tcp_error = f"write tcp 172.18.0.2:443->198.51.100.25:17959: write: {reason}"
            for phase, level in (("writing", "info"), ("reading", "warn")):
                event = {**client_disconnected, "error": f"{phase}: {tcp_error}"}
                self.assertEqual(host.runtime_diagnostic("caddy", json.dumps(event), domain)[0], level)

        stream_error = {
            **client_disconnected,
            "error": "reading: stream error: stream ID 249059; INTERNAL_ERROR; received from peer",
        }
        stream_error_receipt = host.runtime_diagnostic_receipt(
            "caddy", json.dumps(stream_error), domain
        )
        self.assertEqual(stream_error_receipt[0], "warn")
        self.assertEqual(
            stream_error_receipt[1], "Caddy incomplete response (stream error)"
        )
        self.assertEqual(stream_error_receipt[2]["responsePhase"], "reading")
        for error in (
            "reading: context deadline exceeded",
            "reading: stream error: stream ID 7; CANCEL; received from peer",
            "reading: backend error: context canceled",
        ):
            event = {**client_disconnected, "error": error}
            self.assertEqual(host.runtime_diagnostic("caddy", json.dumps(event), domain)[0], "warn")

        delayed_close = {
            "level": "error",
            "logger": "http.handlers.reverse_proxy",
            "msg": "failed to closed connections after delay",
            "error": "write tcp 127.0.0.1:19381->127.0.0.1:37018: write: broken pipe",
            "delay": 600,
        }
        delayed_receipt = host.runtime_diagnostic_receipt(
            "caddy", json.dumps(delayed_close), domain
        )
        self.assertEqual(
            delayed_receipt,
            (
                "error",
                "Caddy delayed stream close",
                {
                    "streamCloseDelaySeconds": "600",
                    "streamCloseError": "broken-pipe",
                },
                None,
            ),
        )
        self.assertNotIn("37018", json.dumps(delayed_receipt))

    def test_collected_postgres_errors_reach_spool_and_redacted_archive(self):
        proc = MagicMock()
        proc.stderr = io.StringIO(
            "2026-12-11T13:58:46Z [1] ERROR:  column secret_field does not exist\n"
            "2026-12-11T13:58:47Z [1] STATEMENT: select secret_field\n"
            "2026-12-11T13:58:48Z [2] ERROR:  column secret_field does not exist\n"
        )
        proc.stdout = io.StringIO()
        proc.wait.return_value = 0
        with closing(sqlite3.connect(":memory:")) as db, mock_container_logs(proc):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_logs(
                db, "db", 1, 2, "postgres", {"node": "s1", "domain": "example.test"}
            )
            (payload,) = db.execute("SELECT payload FROM reports").fetchone()
            rows = db.execute("SELECT source,line FROM lines").fetchall()
            self.assertEqual(len(rows), 1)
            self.assertNotIn("secret_field", repr(rows) + payload)
            report = json.loads(payload)
            self.assertEqual(report["metadata"][0]["occurrences"], 2)
            self.assertEqual(report["level"], "error")

    def test_app_log_failures_record_deploy_gaps_and_keep_other_errors(self):
        cases = [
            ("Error: No such container: app", False, False, "app container"),
            ("Error: container is being removed", True, False, "drain is active"),
            ("Error: container is being removed", False, True, "was recreated"),
            ("Error: container is being removed", False, False, None),
            ("Error: client does not have permission", True, True, None),
            ("Error: dial unix: no such file or directory", True, True, None),
        ]
        with tempfile.TemporaryDirectory() as tmp:
            cfg = {
                "node": "s1",
                "domain": "example.test",
                "zone_dir": tmp,
                "drain_dir": tmp,
            }
            old = {"status": "running", "id": "old"}
            new = {
                "status": "running",
                "id": "new",
                "started": "1970-01-01T00:01:15Z",
            }
            marker = Path(tmp, "s1")
            for error, drain, recreated, reason in cases:
                with self.subTest(error=error, drain=drain, recreated=recreated), closing(
                    sqlite3.connect(":memory:")
                ) as db:
                    if drain:
                        marker.touch()
                    else:
                        marker.unlink(missing_ok=True)
                    db.execute("CREATE TABLE lines(day,source,line)")
                    proc = MagicMock()
                    proc.stderr = io.StringIO(
                        f"1970-01-01T00:01:15Z original app stderr\n{error}\n"
                    )
                    proc.stdout = io.StringIO()
                    proc.wait.return_value = 1
                    with mock_container_logs(proc), patch.object(
                        host, "snapshot", return_value=new if recreated else old
                    ), patch.object(host.sys, "stdout", new_callable=io.StringIO) as log:
                        if reason:
                            host.collect_logs(db, "app", 50, 100, cfg=cfg, before=old)
                            self.assertIn("Known deploy gap for app", log.getvalue())
                            lines = db.execute("SELECT line FROM lines ORDER BY rowid").fetchall()
                            self.assertEqual(len(lines), 2)
                            self.assertIn("original app stderr", lines[0][0])
                            self.assertIn(reason, json.loads(lines[1][0])["message"])
                        else:
                            with self.assertRaisesRegex(RuntimeError, error):
                                host.collect_logs(db, "app", 50, 100, cfg=cfg, before=old)

    def test_missing_database_during_log_read_is_still_a_failure(self):
        proc = MagicMock()
        proc.stderr = io.StringIO("Error: No such container: db\n")
        proc.stdout = io.StringIO()
        proc.wait.return_value = 1
        with mock_container_logs(proc):
            with self.assertRaisesRegex(RuntimeError, "Error: No such container: db"):
                host.collect_logs(None, "db", 50, 100, role="postgres")

    def test_container_events_and_replacements(self):
        ok = {"status": "running", "id": "a", "restarts": 0}
        self.assertFalse(host.changed(None, ok))
        self.assertFalse(host.changed(ok, ok.copy()))
        self.assertTrue(host.changed(ok, {**ok, "restarts": 1}))
        self.assertTrue(host.changed(ok, {**ok, "id": "b"}))
        self.assertTrue(host.changed(None, {"status": "missing"}))

    def test_one_docker_window_preserves_event_order_and_separates_named_containers(self):
        def event(name, action, code):
            return {"Action": action, "Actor": {"Attributes": {
                "name": name, "exitCode": code,
            }}}

        edge_stop = event("edge", "stop", None)
        edge_die = event("edge", "die", "137")
        app_die = event("app", "die", "137")
        other_die = event("outside-roster", "die", "137")
        output = "\n".join(map(json.dumps, [edge_stop, app_die, other_die, edge_die]))
        with patch.object(host, "command", return_value=output.encode()) as docker:
            events = host.container_events(["edge", "app", "db"], 50, 100)

        docker.assert_called_once_with(
            "docker", "events", "--since", "50", "--until", "100",
            "--filter=type=container", "--filter=event=oom", "--filter=event=die",
            "--filter=event=stop", "--filter=container=edge", "--filter=container=app",
            "--filter=container=db", "--format", "{{json .}}",
        )
        self.assertEqual(events, {"edge": [edge_stop, edge_die], "app": [app_die], "db": []})
        self.assertEqual(host.container_failures(events["edge"], False), [])
        self.assertEqual(host.container_failures(events["app"], True), [("die", "137")])

    def test_only_exact_canary_verified_replacement_is_archived_without_an_alert(self):
        old = {"status": "running", "id": "old", "restarts": 0, "oom": False, "exit": 0}
        new = {**old, "id": "new"}
        cases = [
            (new, ["old", "new"], [], False),
            (new, ["other", "new"], [], True),
            (new, [], [], True),
            ({**new, "status": "exited", "exit": 1}, ["old", "new"], [], True),
            ({**new, "restarts": 1}, ["old", "new"], [], True),
            (new, ["old", "new"], [{"Action": "oom"}], True),
            (new, ["old", "new"], [{"Action": "die", "Actor": {"Attributes": {
                "exitCode": "1",
            }}}], True),
        ]
        for current, receipt, events, alert in cases:
            with self.subTest(current=current, receipt=receipt, events=events), closing(
                sqlite3.connect(":memory:")
            ) as db:
                edge.spool(db)
                edge.save_setting(db, "container:app", old)
                db.execute("CREATE TABLE lines(day,source,line)")

                def event_command(*args):
                    if "--filter=container=app" in args:
                        for event in events:
                            event.setdefault("Actor", {}).setdefault("Attributes", {})["name"] = "app"
                        return b"\n".join(json.dumps(event).encode() for event in events)
                    return b""

                with patch.object(host, "snapshot", side_effect=lambda name: (
                    current if name == "app" else old
                )), patch.object(host, "command", side_effect=event_command), patch.object(
                    host, "drift", return_value=""
                ), patch.object(host, "standing_checks"), patch.object(
                    host, "collect_logs"
                ), patch.object(
                    host.subprocess, "run",
                ) as logs:
                    logs.return_value.stderr = b""
                    host.monitor(
                        {"HA_APP_CONTAINER": "app", "HA_LOCAL_PG": "db"},
                        {"node": "s1", "caddy": "edge"},
                        db, db, 0, 100, receipt,
                    )

                reports = db.execute("SELECT payload FROM reports").fetchall()
                lines = db.execute("SELECT line FROM lines").fetchall()
                self.assertEqual(len(reports), int(alert))
                if alert:
                    self.assertEqual(json.loads(reports[0][0])["level"], "error")
                else:
                    self.assertIn("passed the deployment canary", lines[0][0])
                self.assertEqual(edge.load_setting(db, "container:app", None), current)

    def test_collection_keeps_its_cursor_while_the_deploy_canary_is_pending(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            archive = root / "logs"
            archive.mkdir()
            with (archive / ".app-replacement").open("w") as receipt:
                fcntl.flock(receipt, fcntl.LOCK_EX | fcntl.LOCK_NB)
                state = root / "state.json"
                with patch.object(host.reporter, "load_env", return_value={
                    "HA_APP_DIR": tmp,
                }), patch.object(host.reporter, "settings", return_value={
                    "state": str(state),
                    "archive": str(archive),
                }), patch.object(host.sys, "argv", ["host-evidence.py"]), patch.object(
                    host, "monitor",
                ) as monitor, patch.object(
                    host.sys, "stdout", new_callable=io.StringIO
                ) as log:
                    self.assertEqual(host.main(), 0)
                    monitor.assert_not_called()
                    self.assertIn("Known deploy gap", log.getvalue())
                self.assertFalse(state.with_suffix(".sqlite3").exists())

    def test_unresponsive_docker_cli_is_recorded_and_keeps_the_cursor(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            archive = root / "logs"
            archive.mkdir()
            state = root / "state.json"
            timeout = host.subprocess.TimeoutExpired(["docker", "inspect", "app"], 15)
            with patch.object(host.reporter, "load_env", return_value={
                "HA_APP_DIR": tmp,
                "HA_APP_CONTAINER": "app",
            }), patch.object(host, "snapshot", return_value={"status": "missing"}), patch.object(
                host, "record_log_gap",
            ), patch.object(host.reporter, "settings", return_value={
                "state": str(state),
                "archive": str(archive),
                "node": "s1",
            }), patch.object(host.sys, "argv", ["host-evidence.py"]), patch.object(
                host, "monitor", side_effect=timeout,
            ), patch.object(host.sys, "stdout", new_callable=io.StringIO) as log:
                self.assertEqual(host.main(), 0)
                self.assertIn("Docker CLI unresponsive", log.getvalue())
            with closing(sqlite3.connect(state.with_suffix(".sqlite3"))) as db:
                reports = [json.loads(r[0]) for r in db.execute("SELECT payload FROM reports")]
                self.assertEqual([r["message"] for r in reports], ["Host evidence: Docker CLI unresponsive"])
                self.assertEqual(reports[0]["level"], "error")
                self.assertIsNone(edge.load_setting(db, "monitor_since", None))

    def test_drift_inspection_deadline_preserves_the_collection_and_drift_baselines(self):
        with tempfile.TemporaryDirectory() as tmp:
            state = Path(tmp) / "state.sqlite3"
            cursor = int(time.time()) - 120
            previous = "Caddyfile content differs from its bind source"
            container = {"status": "running", "id": "previous"}
            with edge.locked_spool(state) as db, db:
                edge.save_setting(db, "monitor_since", cursor)
                edge.save_setting(db, "config_drift", previous)
                edge.save_setting(db, "container:edge", container)

            inspect = ("docker", "inspect", "-f", "{{json .Mounts}}", "edge")
            deadline = host.subprocess.TimeoutExpired(inspect, 30)
            with patch.object(host.reporter, "load_env", return_value={
                "HA_APP_DIR": tmp, "HA_APP_CONTAINER": "app",
            }), patch.object(
                host.reporter, "settings", return_value={
                    "state": str(state),
                    "archive": str(Path(tmp) / "logs"),
                    "node": "s1",
                    "caddy": "edge",
                },
            ), patch.object(host.sys, "argv", ["host-evidence.py"]), patch.object(
                host, "monitored_containers", return_value=[("caddy", "edge", True)],
            ), patch.object(
                host, "snapshot", return_value={"status": "missing"},
            ), patch.object(host, "routing_install_running", return_value=False), patch.object(
                host, "command", side_effect=[b"", b"{}", deadline],
            ) as docker, patch.object(host, "collect_journald") as journal:
                self.assertEqual(host.main(), 0)
                docker.assert_called_with(*inspect)
                journal.assert_not_called()

            with closing(sqlite3.connect(state)) as db:
                reports = [json.loads(row[0]) for row in db.execute("SELECT payload FROM reports")]
                self.assertEqual([report["message"] for report in reports], ["Host evidence: Docker CLI unresponsive"])
                self.assertEqual(reports[0]["level"], "error")
                self.assertEqual(reports[0]["metadata"][0]["command"], " ".join(inspect))
                self.assertEqual(edge.load_setting(db, "config_drift", None), previous)
                self.assertEqual(edge.load_setting(db, "monitor_since", None), cursor)
                self.assertEqual(edge.load_setting(db, "container:edge", None), container)

    def test_a_missed_renewal_is_noticed_without_any_log_line(self):
        live = {"apps": {"http": {"servers": {
            "tls": {"listen": [":443"], "routes": [
                {"match": [{"host": ["example.com"]}]},
                {"match": [{"host": ["www.example.com", "*.example.com"]}]},
                {"match": [{"host": ["other-app.test"]}]},
            ]},
            "plain": {"listen": [":80"], "routes": [{"match": [{"host": ["plain.example.com"]}]}]},
        }}}}
        s1, s2 = ({"node": node, "domain": "example.com"} for node in ("s1", "s2"))
        self.assertEqual(
            host.edge_certificate_names(live, s1),
            ["example.com", "other-app.test", "www.example.com"],
        )
        self.assertEqual(host.edge_certificate_names(live, s2), ["example.com", "www.example.com"])
        with self.assertRaises(ValueError):
            host.certificate_states({"apps": {"http": {"servers": {}}}}, s2)
        for validity, expected in (
            ((30, 90), {}),
            ((28, 90), {}),
            ((27, 90), "27 days left"),
            ((1, 6), {}),
            ("expired", "expired"),
        ):
            with self.subTest(validity=validity), patch.object(
                host, "certificate_validity", return_value=validity
            ):
                overdue = host.overdue_certificates(host.certificate_states(live, s2))
                self.assertEqual(
                    overdue,
                    expected and {"example.com": expected, "www.example.com": expected},
                )

    def test_edge_files_are_compared_with_the_live_release(self):
        blob = host.git_blob
        self.assertEqual(blob(b"hello\n"), "ce013625030ba8dba906f756967f9e9ca394464a")
        site = "@@HA_DOMAIN@@ {\n\t# note\n\timport peer @@HA_S2_PUBLIC@@ @@HA_S2_WG@@\n}\n"
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "scripts").mkdir()
            (root / "lib").mkdir()
            (root / "lib/tool.py").write_bytes(b"new tool")
            env = {
                "HA_APP_DIR": tmp, "HA_LIB_DIR": str(root / "lib"), "HA_APP_CONTAINER": "app",
                "HA_PEER_PUBLIC": "203.0.113.2", "HA_PEER_WG": "192.0.2.2",
            }
            cfg = {"node": "s1", "caddy": "edge", "domain": "example.com"}
            self.assertIsNone(host.release_difference(env, cfg))
            (root / "scripts/ha-edge-release.json").write_text(json.dumps({
                "commit": "c" * 40, "s1Site": site, "s2Edge": "",
                "files": {
                    "lib/tool.py": {"blob": blob(b"new tool"), "earlier": []},
                    "routing/a.caddy": {"blob": blob(b"a2"), "earlier": [blob(b"a1")]},
                    "routing/b.caddy": {"blob": blob(b"b2"), "earlier": [blob(b"b1")]},
                },
            }))
            state = {"revision": "c" * 40, "a": b"a2", "b": b"b2", "site": (
                "other.test {\n}\nexample.com {\n  import peer 203.0.113.2 192.0.2.2\n}\n"
            )}

            def command(*args):
                return (state["site"] if args[1] == "exec" else state["revision"]).encode()

            def run(args, **_):
                data = state[Path(args[-1]).stem]
                return SimpleNamespace(returncode=int(data is None), stdout=data or b"")

            with patch.object(host, "command", side_effect=command), patch.object(
                host.subprocess, "run", side_effect=run
            ):
                self.assertEqual(host.release_difference(env, cfg), {})
                state.update(a=b"a1", b=b"edited by hand", site="other.test {\n}\n")
                self.assertEqual(host.release_difference(env, cfg), {
                    "behindRelease": "routing/a.caddy",
                    "notInRelease": "routing/b.caddy",
                    "siteDiffers": "Caddyfile",
                })
                state["a"] = None
                self.assertIn("routing/a.caddy", host.release_difference(env, cfg)["behindRelease"])
                state["revision"] = "d" * 40
                self.assertEqual(
                    host.release_difference(env, cfg), {"listOfAnotherRelease": "c" * 10}
                )

    def test_standing_edge_states_report_once_a_day_and_again_after_a_change(self):
        reports = []
        behind = {"behindRelease": "routing/a.caddy"}
        other = {"listOfAnotherRelease": "c" * 10}
        with closing(sqlite3.connect(":memory:")) as db:
            edge.spool(db)

            def check(now, difference, overdue, states=None):
                reports.clear()
                states = states or {"a": (80, 90)}
                with patch.object(host, "command", return_value=b"{}"), patch.object(
                    host, "release_difference", side_effect=[difference]
                ), patch.object(host, "certificate_states", side_effect=[states]), patch.object(
                    host, "overdue_certificates", return_value=overdue
                ), patch("builtins.print") as printed:
                    host.standing_checks(
                        {}, {"caddy": "edge"}, db,
                        lambda message, data, level="error": reports.append((level, data)), now,
                    )
                receipts[:] = [call.args[1] for call in printed.call_args_list]
                return list(reports)

            receipts = []
            check(-60, None, {})
            self.assertEqual([json.loads(line) for line in receipts], [{
                "certificates": {"a": "80 of 90 days left"},
                "releaseFiles": "no list from a release yet",
            }])
            check(-30, None, {})
            self.assertEqual(receipts, [])
            check(-20, {}, {})
            self.assertIn("all as in the live release", receipts[0])
            self.assertEqual(
                check(-10, {}, {}, states=ValueError("no names")),
                [("error", {"certificates": "ValueError"})],
            )
            self.assertEqual(check(0, behind, {}), [("warn", behind)])
            self.assertEqual(check(60, behind, {}), [])
            self.assertEqual(check(86400, behind, {}), [("warn", behind)])
            self.assertEqual(check(86460, {}, {}), [])
            self.assertEqual(check(86520, behind, {}), [("warn", behind)])
            self.assertEqual(check(90000, other, {}), [])
            self.assertEqual(check(90000 + 6 * 3600, other, {}), [("warn", other)])
            self.assertEqual(check(200000, {}, {"a": "unknown"}), [])
            self.assertEqual(
                check(200060, {}, {"a": "unknown"}),
                [("error", {"certificates": {"a": "unknown"}})],
            )
            self.assertEqual(check(200120, {}, {}), [])
            self.assertEqual(
                check(200180, {}, {"a": "20 days left"}),
                [("error", {"certificates": {"a": "20 days left"}})],
            )
            self.assertEqual(
                check(200240, KeyError("files"), {}),
                [("error", {"releaseFiles": "KeyError"})],
            )
            # A release list that cannot be read hides no certificate.
            broken = subprocess.CalledProcessError(1, ["docker", "compose", "-f", "-"])
            self.assertEqual(
                check(200300, broken, {"a": "3 days left"}),
                [
                    ("error", {"releaseFiles": "CalledProcessError: docker compose exit 1"}),
                    ("error", {"certificates": {"a": "3 days left"}}),
                ],
            )
            self.assertEqual(check(200360, broken, {"a": "3 days left"}), [])

    @unittest.skipUnless(shutil.which("docker"), "needs the docker command")
    def test_edge_labels_are_read_from_a_service_that_runs_in_the_root_folder(self):
        text = (Path(__file__).resolve().parent / "docker-compose.s2-edge.yml").read_text()
        cfg = {"node": "s2", "caddy": "edge", "domain": "example.com"}
        run, here, read = subprocess.run, os.getcwd(), []

        def config(args, **options):
            read.append(run(args, **options))
            return read[-1]

        def command(*args):
            if "Labels}}" not in args[-2]:
                return b"c" * 40
            labels = json.loads(read[-1].stdout)["services"]["unbottled-edge"]["labels"]
            return json.dumps({k: v.replace("$$", "$") for k, v in labels.items()}).encode()

        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / "scripts").mkdir()
            (Path(tmp) / "scripts/ha-edge-release.json").write_text(json.dumps({
                "commit": "c" * 40, "s1Site": "", "s2Edge": text, "files": {},
            }))
            env = {
                "HA_APP_DIR": tmp, "HA_APP_CONTAINER": "app",
                "HA_PEER_PUBLIC": "203.0.113.1", "HA_PEER_WG": "192.0.2.1",
            }
            os.chdir("/")
            try:
                with patch.object(host, "command", side_effect=command), patch.object(
                    host.subprocess, "run", side_effect=config
                ):
                    self.assertEqual(host.release_difference(env, cfg), {})
            finally:
                os.chdir(here)

    def test_only_a_completed_inspection_changes_the_verified_drift_baseline(self):
        env, cfg = {}, {"node": "s1"}
        old_drift = "Caddyfile content differs from its bind source"
        new_drift = "Caddyfile bind mount points at a different inode"
        failures = [ValueError("invalid JSON"), ValueError("invalid JSON")]
        with closing(sqlite3.connect(":memory:")) as db, patch.object(
            host, "monitored_containers", return_value=[],
        ), patch.object(host, "routing_install_running", return_value=False), patch.object(
            host, "collect_journald",
        ), patch.object(host, "standing_checks"), patch.object(
            host, "drift", side_effect=[*failures, new_drift, failures[0]]
        ):
            edge.spool(db)
            edge.save_setting(db, "config_drift", old_drift)
            for _ in failures:
                host.monitor(env, cfg, db, db, 0, 100, [])
                self.assertEqual(edge.load_setting(db, "config_drift", None), old_drift)
            host.monitor(env, cfg, db, db, 100, 200, [])
            host.monitor(env, cfg, db, db, 200, 300, [])
            self.assertEqual(edge.load_setting(db, "config_drift", None), new_drift)
            messages = [json.loads(row[0])["message"] for row in db.execute("SELECT payload FROM reports")]
            self.assertEqual(messages, [
                "HA edge configuration inspection failed",
                "HA edge configuration drift",
                "HA edge configuration inspection failed",
            ])

    def test_unhealthy_container_alerts_and_recovery_clears_baseline_silently(self):
        healthy = {"status": "running", "id": "a", "restarts": 0, "oom": False, "exit": 0}
        unhealthy = {**healthy, "health": "unhealthy"}
        self.assertTrue(host.changed(None, unhealthy))
        self.assertTrue(host.changed(healthy, unhealthy))
        self.assertFalse(host.changed(unhealthy, unhealthy.copy()))
        self.assertFalse(host.changed(unhealthy, healthy))
        self.assertFalse(host.clean_replacement(healthy, {**unhealthy, "id": "b"}, ["a", "b"]))

    def test_operator_restart_of_a_helper_is_clean_only_when_nothing_failed(self):
        before = {"status": "running", "id": "a", "restarts": 0, "oom": False, "exit": 0, "started": "t1"}
        after = {**before, "started": "t2"}
        self.assertTrue(host.clean_restart(before, after, []))
        self.assertFalse(host.clean_restart(before, after, [("die", "137")]))
        self.assertFalse(host.clean_restart(before, {**after, "restarts": 1}, []))
        self.assertFalse(host.clean_restart(before, {**after, "oom": True}, []))
        self.assertFalse(host.clean_restart(before, {**after, "id": "b"}, []))
        self.assertFalse(host.clean_restart(before, {**after, "health": "unhealthy"}, []))
        self.assertFalse(host.clean_restart(before, {**after, "status": "exited"}, []))
        self.assertFalse(host.clean_restart(None, after, []))
        self.assertFalse(host.clean_restart(before, before, []))

    def test_operator_recreate_of_a_helper_needs_a_stop_event_and_clean_states(self):
        before = {"status": "running", "id": "a", "restarts": 0, "oom": False, "exit": 0, "started": "t1"}
        after = {**before, "id": "b", "started": "t2"}
        stop = [{"Action": "stop", "Actor": {"Attributes": {}}}]
        self.assertTrue(host.clean_helper_replacement(before, after, stop, []))
        self.assertFalse(host.clean_helper_replacement(before, after, [], []))
        self.assertFalse(host.clean_helper_replacement(before, after, stop, [("die", "137")]))
        self.assertFalse(host.clean_helper_replacement(before, {**after, "restarts": 1}, stop, []))
        self.assertFalse(host.clean_helper_replacement(before, {**after, "oom": True}, stop, []))
        self.assertFalse(host.clean_helper_replacement(before, {**after, "health": "unhealthy"}, stop, []))
        self.assertFalse(host.clean_helper_replacement(before, {**after, "status": "exited"}, stop, []))
        self.assertFalse(host.clean_helper_replacement(before, {**before, "started": "t2"}, stop, []))
        self.assertFalse(host.clean_helper_replacement(None, after, stop, []))

    def test_a_killed_exit_after_a_docker_stop_is_the_operators_restart(self):
        def event(action, code=None):
            attributes = {} if code is None else {"exitCode": code}
            return {"Action": action, "Actor": {"Attributes": attributes}}

        self.assertEqual(host.container_failures([event("die", "0")], False), [])
        self.assertEqual(
            host.container_failures([event("stop"), event("die", "137")], False), []
        )
        self.assertEqual(
            host.container_failures([event("die", "137")], False), [("die", "137")]
        )
        self.assertEqual(
            host.container_failures([event("stop"), event("oom"), event("die", "137")], False),
            [("oom", None)],
        )
        self.assertEqual(
            host.container_failures([event("stop"), event("die", "137")], True),
            [("die", "137")],
        )

    def test_monitored_containers_cover_stateful_and_ha_services_without_false_missing_alerts(self):
        s1_roster = host.monitored_containers(
            {"HA_APP_CONTAINER": "next-vibe-app", "HA_LOCAL_PG": "prod-postgres"},
            {"node": "s1", "caddy": "caddy-caddy-1"},
        )
        self.assertIn(("redis", "prod-redis", False), s1_roster)
        self.assertIn(("minio", "prod-minio", False), s1_roster)
        self.assertIn(("dns-health", "ha-edge-dns-health", False), s1_roster)
        self.assertIn(("pdns", "ha-edge-pdns", False), s1_roster)
        self.assertIn(("wg-forward", "pg-wg-forward", False), s1_roster)

        s2_roster = host.monitored_containers(
            {
                "HA_APP_CONTAINER": "app-ha",
                "HA_LOCAL_PG": "pg-replica",
                "HA_LOCAL_REDIS_CONTAINER": "ha-redis",
                "HA_LOCAL_MINIO_CONTAINER": "ha-minio",
            },
            {"node": "s2", "caddy": "caddy"},
        )
        self.assertIn(("redis", "ha-redis", False), s2_roster)
        self.assertIn(("minio", "ha-minio", False), s2_roster)
        self.assertIn(("wg-forward", "minio-wg-forward", False), s2_roster)

        ok = {"status": "running", "id": "a", "restarts": 0, "oom": False, "exit": 0}
        missing = {"status": "missing"}
        with closing(sqlite3.connect(":memory:")) as db:
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            edge.save_setting(db, "container:prod-redis", ok)
            with patch.object(
                host,
                "snapshot",
                side_effect=lambda name: ok if name in ("app", "db", "edge") else missing,
            ), patch.object(host, "command", return_value=b""), patch.object(
                host, "drift", return_value=""
            ), patch.object(host, "standing_checks"), patch.object(host, "collect_logs"):
                host.monitor(
                    {"HA_APP_CONTAINER": "app", "HA_LOCAL_PG": "db"},
                    {"node": "s1", "caddy": "edge"},
                    db,
                    db,
                    10,
                    20,
                    [],
                )
            reports = [json.loads(r[0]) for r in db.execute("SELECT payload FROM reports").fetchall()]
            # prod-redis was previously running and disappeared -> alerted; never-installed optional containers -> skipped
            self.assertEqual(len(reports), 1)
            self.assertEqual(reports[0]["message"], "HA container state changed")
            self.assertEqual(reports[0]["metadata"][0]["container"], "prod-redis")

    def test_expanded_container_diagnostics_cover_app_pg_caddy_redis_minio_dns_and_forwarder(self):
        domain = "example.test"
        # Postgres numeric field overflow
        pg_overflow = "2026-12-13 15:35:46.231 UTC [96] appuser@postgres/192.0.2.2 app=vibe-app ERROR:  numeric field overflow"
        self.assertEqual(
            host.runtime_diagnostic_receipt("postgres", pg_overflow, domain),
            ("error", "PostgreSQL ERROR: numeric field overflow", {"postgresApplication": "vibe-app"}, None),
        )
        # App uncaught/fatal without matching indented structured metadata
        self.assertEqual(
            host.runtime_diagnostic_receipt("app", "FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory", domain),
            ("error", "App runtime fatal error", {"appFatalKind": "heap-oom"}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("app", "Error: listen EADDRINUSE: address already in use :::3000", domain),
            ("error", "App runtime fatal error", {"appFatalKind": "address-in-use"}, None),
        )
        self.assertIsNone(
            host.runtime_diagnostic_receipt("app", '  errorMessage: "EADDRINUSE: nested field"', domain)
        )
        # Caddy HTTP challenge lookup
        challenge = {
            "level": "warn",
            "logger": "http",
            "msg": "looking up info for HTTP challenge",
            "error": f"no information found to solve challenge for identifier: {domain}",
            "identifier": domain,
        }
        self.assertEqual(
            host.runtime_diagnostic_receipt("caddy", json.dumps(challenge), domain),
            ("warn", "Caddy HTTP challenge lookup", {"caddyCause": "no-challenge-info", "acmeSite": "apex"}, None),
        )
        # Redis
        self.assertIsNone(
            host.runtime_diagnostic_receipt("redis", "1:M 14 Dec 2026 07:45:38.311 * DB saved on disk", domain)
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("redis", "1:M 14 Dec 2026 07:45:38.311 # Background saving error", domain),
            ("error", "Redis runtime error", {"redisCause": "background-save-failed"}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("redis", "1:M 14 Dec 2026 07:45:38.311 # WARNING Memory overcommit must be enabled (overcommit_memory)", domain),
            ("warn", "Redis runtime warning", {"redisCause": "overcommit-warning"}, None),
        )
        # MinIO
        self.assertEqual(
            host.runtime_diagnostic_receipt("minio", "ERROR Unable to sync replication target secret-bucket", domain),
            ("error", "MinIO runtime error", {"minioCause": "replication-failed"}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt(
                "minio",
                'Error: unable to replicate private-bucket/private-key. '
                'Target (mc) returned Head "https://private-host/": dial tcp: connect: connection timed out',
                domain,
            ),
            ("error", "MinIO runtime error", {"minioCause": "replication-failed"}, None),
        )
        # DNS health (no IPs leaked)
        removed = "10:59:39 ha-dns-health: node s1 (203.0.113.10) REMOVED from rotation (failed 2 probes)"
        removed_receipt = host.runtime_diagnostic_receipt("dns-health", removed, domain)
        self.assertEqual(
            removed_receipt,
            ("error", "HA DNS health removed node from rotation", {"targetNode": "s1", "dnsHealthEvent": "removed-from-rotation"}, None),
        )
        self.assertNotIn("203.0.113.10", json.dumps(removed_receipt))
        removed_with_reason = host.runtime_diagnostic_receipt(
            "dns-health",
            removed + "; last probe: direct http://192.0.2.55:3100 http 503 "
            "readiness=v1-renderer-not-listening readinessDetail=renderer-connection-refused",
            domain,
        )
        self.assertEqual(
            removed_with_reason,
            ("error", "HA DNS health removed node from rotation", {
                "targetNode": "s1",
                "dnsHealthEvent": "removed-from-rotation",
                "probeFailure": "http-503",
                "upstreamReadiness": "v1-renderer-not-listening",
                "upstreamReadinessDetail": "renderer-connection-refused",
            }, None),
        )
        probe_failed = (
            "10:59:40 ha-dns-health: node s1 probe failing: public http 503 "
            "readiness=v1-renderer-cpu-steal readinessDetail=renderer-deadline-cpu-steal-64pct-852ms "
            "readinessSampleAt=2026-12-27T17:20:01.892Z"
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("dns-health", probe_failed, domain),
            ("warn", "HA DNS health probe failing", {
                "targetNode": "s1",
                "probeFailure": "http-503",
                "upstreamReadiness": "v1-renderer-cpu-steal",
                "upstreamReadinessDetail": "renderer-deadline-cpu-steal-64pct-852ms",
                "readinessSampleAt": "2026-12-27T17:20:01.892Z",
            }, None),
        )
        no_origin = "10:59:39 ha-dns-health: no passing origin; keeping administratively eligible addresses; origins: s1=probe-failed(2 consecutive) s2=drained"
        self.assertEqual(
            host.runtime_diagnostic_receipt("dns-health", no_origin, domain),
            ("error", "HA DNS health has no passing origin", {
                "dnsHealthEvent": "no-passing-origin-probe-failed",
                "dnsOriginS1": "probe-failed", "dnsOriginS2": "drained",
            }, None),
        )
        drain_origin = "07:23:50 ha-dns-health: no passing origin; keeping administratively eligible addresses; origins: s1=awaiting-rise(1/2) s2=drained"
        self.assertEqual(
            host.runtime_diagnostic_receipt("dns-health", drain_origin, domain),
            ("warn", "HA DNS health has no passing origin during drain", {
                "dnsHealthEvent": "no-passing-origin-during-drain",
                "dnsOriginS1": "awaiting-rise", "dnsOriginS2": "drained",
            }, None),
        )
        probe_fail = "10:59:35 ha-dns-health: node s1 probe failing: public http 000 (curl_exit=28 phase=connect)"
        self.assertEqual(
            host.runtime_diagnostic_receipt("dns-health", probe_fail, domain),
            ("warn", "HA DNS health probe failing", {
                "targetNode": "s1", "probeFailure": "connect-timeout",
                "probePhase": "connect", "probeCurlExit": "28",
            }, None),
        )
        # PowerDNS & WG forwarder
        self.assertEqual(
            host.runtime_diagnostic_receipt("redis", "1:M 15 Dec 2026 02:34:18.385 # Possible SECURITY ATTACK detected. It looks like somebody is sending POST or Host: commands to Redis. This is likely due to an attacker attempting to use Cross Protocol Scripting to compromise your Redis instance. Connection from 172.20.0.7:52632 aborted.", domain),
            ("warn", "Redis refused an HTTP request on its port", {"redisCause": "cross-protocol-connection", "peerAddress": "172.20.0.7"}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("pdns", "Dec 15 02:41:12 AXFR-out zone 'unbottled.ai', client '203.0.113.9:59554', failed: client may not request AXFR", domain),
            ("warn", "PowerDNS refused a zone transfer request", {"pdnsCause": "axfr-refused"}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("pdns", "Dec 14 05:30:20 Received question from socket which had no remote address, dropping (Transport endpoint is not connected)", domain),
            ("warn", "PowerDNS closed a TCP query connection its client had already reset", {"pdnsCause": "tcp-client-reset", "pdnsSocketStage": "before-query-read"}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("pdns", "Dec 14 05:30:20 Received question from socket which had no remote address, dropping (Bad file descriptor)", domain),
            ("warn", "PowerDNS could not identify a TCP client before reading its query", {"pdnsCause": "tcp-peer-lookup-failed", "pdnsSocketStage": "before-query-read"}, None),
        )
        self.assertEqual(
            host.runtime_diagnostic_receipt("wg-forward", "[ALERT] (1) : Server target/t is DOWN, reason: Layer4 timeout", domain),
            ("error", "WireGuard TCP forwarder backend down", {"forwarderCause": "backend-down"}, None),
        )

    def test_dns_health_transfer_failure_retains_the_partial_http_response(self):
        for exit_code, failure in (("28", "transfer-timeout"), ("18", "transport-failure")):
            with self.subTest(exit_code=exit_code):
                self.assertEqual(
                    host.dns_probe_failure_fields(
                        f"public http 503 (curl_exit={exit_code} phase=response-transfer)"
                    ),
                    {
                        "probeFailure": failure, "probeStatus": "503",
                        "probePhase": "response-transfer", "probeCurlExit": exit_code,
                    },
                )

    def test_dns_health_stdout_lines_are_collected_and_spooled(self):
        proc = MagicMock()
        proc.stdout = io.StringIO(
            "2026-12-13T10:59:35Z 10:59:35 ha-dns-health: node s1 probe failing: public http 503\n"
            "2026-12-13T10:59:39Z 10:59:39 ha-dns-health: node s1 (203.0.113.10) REMOVED from rotation (failed 2 probes)\n"
        )
        proc.stderr = io.StringIO()
        proc.wait.return_value = 0
        with closing(sqlite3.connect(":memory:")) as db, mock_container_logs(proc):
            edge.spool(db)
            db.execute("CREATE TABLE lines(day,source,line)")
            host.collect_logs(
                db, "ha-edge-dns-health", 1, 2, "dns-health", {"node": "s2", "domain": "example.test"}
            )
            reports = [json.loads(r[0]) for r in db.execute("SELECT payload FROM reports ORDER BY id").fetchall()]
        self.assertEqual(len(reports), 2)
        self.assertEqual(reports[0]["message"], "HA DNS health probe failing")
        self.assertEqual(reports[1]["message"], "HA DNS health removed node from rotation")
        self.assertNotIn("203.0.113.10", json.dumps(reports))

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
                ("warn", "HA steal shed: edge withdrawn from DNS during measured CPU steal"),
                ("warn", "HA steal shed: DNS withdrawal marker cleared outside automatic recovery"),
            ],
        )
        on = reports[0]["metadata"][0]["hostRuntimeReceipt"]
        self.assertEqual(on, {"haService": "steal-shed", "shedNode": "s1", "lastStealPct": "66", "causeAttribution": "unverified"})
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

    def test_docker_dns_mx_timeout_for_a_dead_domain_is_not_reported(self):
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
        # Only MX queries are rechecked; the live MX domain and the A query stay.
        self.assertEqual(checked, [("dead.example.", "MX"), ("alive.example.", "MX")])
        self.assertEqual(sum(r["metadata"][0]["occurrences"] for r in reports), 2)

    def test_dns_domain_is_dead_needs_servfail_or_nxdomain_from_every_upstream(self):
        class Result:
            def __init__(self, stdout):
                self.stdout = stdout

        def runner(statuses):
            answers = iter(statuses)

            def run(args, **kwargs):
                # The default budget admits the SERVFAIL replies Docker
                # missed after four seconds, without retrying the question.
                self.assertEqual(args[:3], ["dig", "-r", "+tries=1"])
                self.assertFalse(any(arg.startswith("+time") for arg in args))
                self.assertGreater(kwargs["timeout"], 5)
                return Result(f";; ->>HEADER<<- opcode: QUERY, status: {next(answers)}, id: 1")

            return run

        servers = ["192.0.2.1", "192.0.2.2"]
        self.assertTrue(host.dns_domain_is_dead("x.example.", "MX", servers, runner(["SERVFAIL", "NXDOMAIN"])))
        self.assertFalse(host.dns_domain_is_dead("x.example.", "MX", servers, runner(["SERVFAIL", "NOERROR"])))
        self.assertFalse(
            host.dns_domain_is_dead("x.example.", "MX", servers, lambda *a, **k: Result(";; connection timed out"))
        )
        self.assertFalse(host.dns_domain_is_dead("x.example.", "MX", [], runner([])))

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
                actual_level, _, details, _ = host.journal_diagnostic_receipt(entry, "next-vibe-app")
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
        actual_level, actual_msg, details, unit = host.journal_diagnostic_receipt(steal_entry, "next-vibe-app")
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
        level, message, details, _ = host.journal_diagnostic_receipt(entry, "next-vibe-app")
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
        level, message, details, _ = host.journal_diagnostic_receipt(entry, "next-vibe-app")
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
        level, message, details, _ = host.journal_diagnostic_receipt(entry, "next-vibe-app")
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
                "MESSAGE": '2026-12-14T07:49:23Z [ha-edge-smoke s1->s2] rc=1 result={"last_status": "fail", "last_summary": "secret url"}',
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
        for private in ("192.0.2.1", "198.51.100.20", "private-host", "secret url", "12345"):
            self.assertNotIn(private, serialized)


if __name__ == "__main__":
    unittest.main()
