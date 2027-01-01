"""Drain policy decisions (scripts/ha-drain-policy.py) and the app-wait loop of
scripts/ha-node-drain.sh against fixture status files."""
import datetime
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("ha_drain_policy", HERE / "ha-drain-policy.py")
policy = importlib.util.module_from_spec(spec)
spec.loader.exec_module(policy)

NOW = datetime.datetime(2026, 12, 4, 18, 0, 0, tzinfo=datetime.timezone.utc)
STALL = 900
MAX_WAIT = 7200


def status(role, counts, loops=(), runs=(), tasks=None, http=None, at=NOW, **extra):
    body = {"role": role, "at": at.isoformat().replace("+00:00", "Z"), "counts": counts,
            "activeAiWork": {"loops": list(loops), "runs": list(runs)}, **extra}
    if tasks is not None:
        body["tasksDetail"] = tasks
    if http is not None:
        body["stalestHttpRequest"] = http
    return body


def loop(id_, age_s, idle_s, phase="streaming", **extra):
    return {"id": id_, "phase": phase, "ageMs": age_s * 1000, "idleMs": idle_s * 1000, **extra}


def run(id_, age_s, idle_s, phase="executing", kind="interactive"):
    return {"id": id_, "kind": kind, "phase": phase, "ageMs": age_s * 1000, "idleMs": idle_s * 1000}


SERVER_IDLE = status("server", {"loops": 0, "runs": 0, "tasks": 0, "wsClients": 4})


def decide(next_status, server_status=SERVER_IDLE, elapsed=60):
    return policy.decide([next_status, server_status], elapsed, STALL, MAX_WAIT)


class DecideTest(unittest.TestCase):
    def test_owner_heartbeat_drives_all_run_kinds(self):
        for idle, expected in ((10, "wait"), (STALL + 1, "stalled")):
            with self.subTest(idle=idle):
                next_status = status(
                    "next", {"loops": 1, "runs": 2, "http": 1},
                    ownerHeartbeat=True,
                    loops=[loop("chat", 1900, idle, pendingTools=["tool"])],
                    runs=[run("relay", 1900, idle), run("media", 1900, idle, kind="media")],
                    http={"ageMs": 1900000, "idleMs": idle * 1000, "endpoint": "/v1/chat/completions"},
                )
                server_status = status(
                    "server", {"tasks": 1}, ownerHeartbeat=True,
                    tasks=[{"id": "cron", "ageMs": 1900000, "idleMs": idle * 1000}],
                )
                verdict, _, _, _, summary = decide(next_status, server_status, elapsed=1900)
                self.assertEqual(verdict, expected)
                for label in ("next.loop=chat", "next.run=relay", "next.run=media", "next.http=1", "server.task=cron"):
                    self.assertIn(label, summary)

    def test_idle_node(self):
        verdict, busy, ws, hub, _ = decide(status("next", {"loops": 0, "runs": 0, "tasks": 0, "http": 0}))
        self.assertEqual((verdict, busy, ws, hub), ("idle", 0, 4, False))

    def test_long_streaming_run_keeps_waiting_past_old_timeout(self):
        # r1204m: a coding session streaming for 28 min, last part 2 s ago.
        verdict, busy, _, _, summary = decide(
            status("next", {"loops": 1, "runs": 1, "tasks": 0, "http": 0},
                   loops=[loop("run-a", 28 * 60, 2, creditHoldIds=["h1", "h2"])],
                   runs=[run("run-a", 28 * 60, 28 * 60)]),
            elapsed=1500)
        self.assertEqual((verdict, busy), ("wait", 2))
        self.assertIn("next.loop=run-a[age=28m00s idle=2s phase=streaming holds=2]", summary)
        # The run's own phase is 28 min old; it is judged through its loop.
        self.assertIn("next.run=run-a[age=28m00s idle=2s kind=interactive phase=executing via-loop]", summary)

    def test_leaked_loop_fails_fast_with_its_id(self):
        verdict, _, _, _, summary = decide(
            status("next", {"loops": 2, "runs": 0, "tasks": 0, "http": 0},
                   loops=[loop("alive", 600, 1), loop("leak-1", 3000, 960)]))
        self.assertEqual(verdict, "stalled")
        self.assertTrue(summary.startswith("STALLED[next.loop=leak-1 no progress for >=15m00s]"), summary)
        # Stalest item first, so the log line leads with the problem.
        self.assertLess(summary.index("leak-1["), summary.index("alive["))

    def test_loop_waiting_on_a_tool_is_not_a_leak(self):
        verdict, _, _, _, summary = decide(
            status("next", {"loops": 1, "runs": 0, "tasks": 0, "http": 0},
                   loops=[loop("w", 3600, 3000, pendingTools=["coding-agent"])]),
            elapsed=3000)
        self.assertEqual(verdict, "wait")
        self.assertIn("waiting-on-tool=coding-agent", summary)

    def test_ceiling_is_the_safety_net(self):
        verdict, _, _, _, _ = decide(
            status("next", {"loops": 1, "runs": 0, "tasks": 0, "http": 0}, loops=[loop("x", 9000, 1)]),
            elapsed=MAX_WAIT)
        self.assertEqual(verdict, "ceiling")

    def test_stalled_run_without_loop(self):
        verdict, _, _, _, summary = decide(
            status("next", {"loops": 0, "runs": 1, "tasks": 0, "http": 0},
                   runs=[run("fin", 2000, 1000, phase="finalizing")]))
        self.assertEqual(verdict, "stalled")
        self.assertIn("next.run=fin", summary.split("]")[0])

    def test_run_told_to_stop_unwinds_instead_of_failing_the_drain(self):
        # prod r1219d 12-19: run 08136018 idle 22 min failed S2's drain at 2 s.
        # Once the app stops it (claim gone) it unwinds or becomes an orphan.
        stopped = dict(run("08136018", 1331, 1331), abortedForMs=2000, where=["compaction"])
        verdict, _, _, _, summary = decide(
            status("next", {"loops": 0, "runs": 1, "tasks": 0, "http": 0}, runs=[stopped]))
        self.assertEqual(verdict, "wait")
        self.assertIn("unwinding where=compaction", summary)

    def test_released_orphan_is_named_but_not_work(self):
        body = status("next", {"loops": 0, "runs": 1, "tasks": 0, "http": 0},
                      runs=[run("live", 30, 1)])
        body["activeAiWork"]["orphans"] = [
            {"id": "08136018", "kind": "interactive", "ageMs": 1400000,
             "orphanedForMs": 5000, "where": ["compaction"]}]
        verdict, busy, _, _, summary = decide(body)
        self.assertEqual((verdict, busy), ("wait", 1))
        self.assertIn("next.orphan=08136018[age=", summary)
        self.assertIn("where=compaction", summary)

    def test_http_and_tasks_wait_while_ai_work_is_alive(self):
        # A headless ai-run request blocks for the whole run; an async tool
        # task belongs to the loop. Neither is a leak while the loop streams.
        next_status = status("next", {"loops": 1, "runs": 0, "tasks": 1, "http": 1},
                             loops=[loop("l", 1800, 3)],
                             tasks=[{"id": "task-1", "label": "video gen", "ageMs": 1700_000}],
                             http={"endpoint": "agent/ai-run", "method": "POST", "requestId": "r1",
                                   "phase": "handler", "ageMs": 1800_000, "idleMs": 1800_000})
        self.assertEqual(decide(next_status)[0], "wait")

    def test_http_leak_is_reported_once_ai_work_is_gone(self):
        verdict, _, _, _, summary = decide(
            status("next", {"loops": 0, "runs": 0, "tasks": 0, "http": 1},
                   http={"endpoint": "v1/images", "method": "POST", "requestId": "req-9",
                         "phase": "response", "ageMs": 2000_000, "idleMs": 1000_000}))
        self.assertEqual(verdict, "stalled")
        self.assertIn("req=req-9", summary)

    def test_streaming_http_response_is_alive(self):
        verdict = decide(status("next", {"loops": 0, "runs": 0, "tasks": 0, "http": 1},
                                http={"endpoint": "e", "method": "GET", "requestId": None,
                                      "phase": "response", "ageMs": 5000_000, "idleMs": 1000}))[0]
        self.assertEqual(verdict, "wait")

    def test_old_task_without_ai_work_is_stalled(self):
        verdict, _, _, _, summary = decide(
            status("next", {"loops": 0, "runs": 0, "tasks": 0, "http": 0}),
            status("server", {"loops": 0, "runs": 0, "tasks": 1, "wsClients": 0},
                   tasks=[{"id": "cron-7", "label": "model catalog scan", "ageMs": 901_000}]))
        self.assertEqual(verdict, "stalled")
        self.assertIn("server.task=cron-7", summary)

    def test_legacy_status_without_idle_counts_from_drain_start(self):
        legacy = status("next", {"loops": 1, "runs": 0, "tasks": 0, "http": 0},
                        loops=[{"id": "old", "phase": "streaming", "ageMs": 5000_000}])
        self.assertEqual(decide(legacy, elapsed=600)[0], "wait")
        self.assertEqual(decide(legacy, elapsed=900)[0], "stalled")

    def test_counter_without_detail_counts_from_drain_start(self):
        s = status("server", {"loops": 0, "runs": 0, "tasks": 0, "cronAttempts": 1, "wsClients": 0})
        nxt = status("next", {"loops": 0, "runs": 0, "tasks": 0, "http": 0})
        self.assertEqual(decide(nxt, s, elapsed=100)[0], "wait")
        verdict, _, _, _, summary = decide(nxt, s, elapsed=900)
        self.assertEqual(verdict, "stalled")
        self.assertIn("server.cronAttempts=1", summary)

    def test_unknown_until_both_files_are_fresh(self):
        stale = status("server", {"loops": 0}, at=NOW - datetime.timedelta(seconds=30))
        fresh = policy.parse_statuses([json.dumps(status("next", {"loops": 0})), json.dumps(stale), "garbage"], NOW)
        self.assertEqual(len(fresh), 1)
        self.assertEqual(policy.decide(fresh, 10, STALL, MAX_WAIT)[0], "unknown")

    def test_hub_drained(self):
        server = status("server", {"loops": 0, "runs": 0, "tasks": 0, "wsClients": 0}, wsClosed=True)
        self.assertEqual(decide(status("next", {"loops": 0}), server)[3], True)

    def test_fmt_age(self):
        self.assertEqual([policy.fmt_age(s) for s in (5, 75, 3725)], ["5s", "1m15s", "1h02m"])

    def test_drain_summary_includes_thread_and_user_or_lead(self):
        user_loop = {
            **loop("run-user", 1000, 950),
            "threadId": "thr-111",
            "userId": "usr-222",
            "leadId": "lead-ignored-when-user-present",
        }
        user_run = run("run-user", 1000, 1000)
        verdict, _, _, _, summary = decide(
            status("next", {"loops": 1, "runs": 1, "tasks": 0, "http": 0},
                   loops=[user_loop], runs=[user_run]))
        self.assertEqual(verdict, "stalled")
        self.assertIn("thread=thr-111 user=usr-222", summary)
        self.assertNotIn("lead-ignored-when-user-present", summary)
        # Run inherits thread/user from its paired loop too.
        self.assertEqual(summary.count("thread=thr-111 user=usr-222"), 2)

        guest_loop = {
            **loop("run-guest", 1000, 950),
            "threadId": "thr-incog",
            "leadId": "lead-999",
        }
        verdict2, _, _, _, summary2 = decide(
            status("next", {"loops": 1, "runs": 0, "tasks": 0, "http": 0},
                   loops=[guest_loop]))
        self.assertEqual(verdict2, "stalled")
        self.assertIn("thread=thr-incog lead=lead-999", summary2)


def decide_soft(next_status, server_status=SERVER_IDLE, elapsed=60):
    return policy.decide_soft([next_status, server_status], elapsed, STALL, MAX_WAIT)


class DecideSoftTest(unittest.TestCase):
    """The soft drain waits only for AI work that predates it."""

    def test_old_agent_run_keeps_the_soft_drain_waiting(self):
        verdict, busy, _, _, summary = decide_soft(
            status("next", {"loops": 1, "runs": 1, "tasks": 0, "http": 3},
                   loops=[loop("long", 26 * 60, 3)], runs=[run("long", 26 * 60, 26 * 60)]),
            elapsed=120)
        self.assertEqual((verdict, busy), ("wait", 2))
        self.assertIn("next.loop=long[age=26m00s idle=3s", summary)
        self.assertNotIn("http", summary)

    def test_runs_started_after_the_soft_drain_and_http_do_not_count(self):
        verdict, busy, _, _, _ = decide_soft(
            status("next", {"loops": 1, "runs": 0, "tasks": 1, "http": 5},
                   loops=[loop("fallback-run", 30, 1)],
                   tasks=[{"id": "t1", "label": "cron", "ageMs": 600_000}],
                   http={"method": "GET", "endpoint": "/x", "phase": "body", "idleMs": 999_000,
                         "ageMs": 999_000}),
            elapsed=120)
        self.assertEqual((verdict, busy), ("idle", 0))

    def test_old_leaked_loop_stalls_the_soft_drain(self):
        verdict, _, _, _, summary = decide_soft(
            status("next", {"loops": 1, "runs": 0, "tasks": 0, "http": 0},
                   loops=[loop("leak", 3600, STALL + 5)]),
            elapsed=1200)
        self.assertEqual(verdict, "stalled")
        self.assertIn("STALLED[next.loop=leak", summary)

    def test_old_loop_waiting_on_a_tool_is_not_stalled(self):
        verdict, _, _, _, _ = decide_soft(
            status("next", {"loops": 1, "runs": 0, "tasks": 0, "http": 0},
                   loops=[loop("tool", 3600, STALL + 5, pendingTools=["run_code"])]),
            elapsed=1200)
        self.assertEqual(verdict, "wait")

    def test_video_tool_progress_distinguishes_local_encoding_from_provider_read(self):
        label = "execute-tool:describe_video"
        verdict, _, _, _, summary = decide_soft(
            status("next", {"loops": 1}, loops=[loop(
                "video", 3600, STALL + 5, pendingTools=[label, label],
                toolProgress=[
                    {"label": label, "phase": "video-encode", "idleMs": 800},
                    {"label": label, "phase": "provider-body:openrouter:qwen", "idleMs": 65000},
                ],
            )]), elapsed=1200)
        self.assertEqual(verdict, "wait")
        self.assertIn("describe_video:video-encode:0s", summary)
        self.assertIn("describe_video:provider-body:openrouter:qwen:1m05s", summary)

    def test_soft_ceiling(self):
        verdict, _, _, _, _ = decide_soft(
            status("next", {"loops": 1, "runs": 0, "tasks": 0, "http": 0}, loops=[loop("long", 9000, 1)]),
            elapsed=MAX_WAIT)
        self.assertEqual(verdict, "ceiling")

    def test_unknown_without_both_files(self):
        verdict, *_ = policy.decide_soft([status("next", {"loops": 0})], 10, STALL, MAX_WAIT)
        self.assertEqual(verdict, "unknown")


class DrainShellFixture(unittest.TestCase):
    """Dry-run `ha-node-drain.sh <verb>` with a fixture docker that serves status files."""

    def run_wait(self, scenario, extra_env=None, verb="app-wait", inspect=None, setup=None, args=()):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "bin").mkdir()
            (root / "scripts").mkdir()
            for name in ("ha-node-drain.sh", "ha-drain-policy.py"):
                (root / "scripts" / name).write_text((HERE / name).read_text())
            conf = root / "ha.env"
            conf.write_text("HA_NODE=s2\nHA_PEER=s1\nHA_SELF_PUBLIC=192.0.2.2\nHA_PEER_PUBLIC=192.0.2.1\n")
            script = root / "scripts" / "ha-node-drain.sh"
            script.write_text(script.read_text().replace("/etc/ha-failover/ha.env", str(conf)))
            (root / "polls").write_text("0")
            # docker exec <app> sh -c "<cmd>": status reads go to the scenario
            # generator, everything else (request / ws-close writes) succeeds.
            docker = root / "bin" / "docker"
            docker.write_text("""#!/bin/bash
case "$1" in
  inspect)
    if [ "$SCENARIO" = stopped ] && [ "${2:-}" = -f ]; then echo exited; fi
    exit 0 ;;
  exec)
    [ "$SCENARIO" != stopped ] || { touch "$FIXTURE_ROOT/unexpected-exec"; exit 1; }
    shift 2
    [ "$1" = sh ] && shift 2
    request="$FIXTURE_ROOT/app-request"
    case "$*" in
      *"rm -f "*/request*) [ "$SCENARIO" != stuck ] && rm -f "$request" ;;
      *"cat "*/request*) [ "$SCENARIO" != unreadable ] || exit 1; [ ! -e "$request" ] || cat "$request" ;;
      *status-next.json*) python3 "$FIXTURE_GEN" ;;
      *'test -f /app/src/vibe/platforms/web/drain.ts'*) exit 0 ;;
      *) exit 0 ;;
    esac ;;
  *) exit 0 ;;
esac
""")
            docker.chmod(0o700)
            gen = root / "gen.py"
            gen.write_text("""
import datetime, json, os, pathlib
root = pathlib.Path(os.environ["FIXTURE_ROOT"])
polls = int((root / "polls").read_text()) + 1
(root / "polls").write_text(str(polls))
at = datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z")
scenario = os.environ["SCENARIO"]
busy = scenario == "leak" or (scenario == "progress" and polls < 4)
loops = []
if busy:
    idle = 2000 if scenario == "leak" else 1000
    loops = [{"id": "loop-" + scenario, "phase": "streaming", "ageMs": 1800000, "idleMs": idle * 1000 if scenario == "leak" else idle}]
nxt = {"role": "next", "at": at, "counts": {"loops": len(loops), "runs": 0, "tasks": 0, "http": 0},
       "activeAiWork": {"loops": loops, "runs": []}, "tasksDetail": []}
srv = {"role": "server", "at": at, "counts": {"loops": 0, "runs": 0, "tasks": 0, "wsClients": 0},
       "wsClosed": (root / "ws-closed").exists(), "activeAiWork": {"loops": [], "runs": []}}
if not busy:
    (root / "ws-closed").write_text("1")
print(json.dumps(nxt)); print(json.dumps(srv))
""")
            env = {**os.environ, "PATH": str(root / "bin") + ":" + os.environ["PATH"],
                   "FIXTURE_GEN": str(gen), "FIXTURE_ROOT": str(root), "SCENARIO": scenario,
                   "HA_DRAIN_STABLE": "1", "HA_DRAIN_WS_GRACE": "3", "HA_DRAIN_POLL": "0.2",
                   **(extra_env or {})}
            env.setdefault("HA_CADDY_DRAIN_DIR", str(root / "caddy-drain"))
            env.setdefault("HA_ZONE_DIR", str(root / "zones"))
            if setup:
                setup(root)
            proc = subprocess.run(["bash", str(script), verb, *args], cwd=root, env=env, timeout=60,
                                  stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            if inspect:
                inspect(root)
            return proc



class AppWaitShellTest(DrainShellFixture):
    def test_progressing_work_finishes_and_drains(self):
        proc = self.run_wait("progress")
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("next.loop=loop-progress[age=30m00s idle=1s", proc.stdout)
        self.assertIn("app: idle for 1s", proc.stdout)

    def test_leak_fails_fast_with_ids(self):
        proc = self.run_wait("leak")
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("drain stalled", proc.stdout)
        self.assertIn("next.loop=loop-leak", proc.stdout)

    def test_ceiling_fails_loudly(self):
        proc = self.run_wait("leak", {"HA_DRAIN_STALL": "999999", "HA_DRAIN_MAX_WAIT": "1"})
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("drain ceiling", proc.stdout)


class SoftDrainShellTest(DrainShellFixture):
    """Dry-run `ha-node-drain.sh soft-drain` against the same fixture docker."""

    SOFT_ENV = {"HA_AI_DRAIN_SUPPORTED": "1", "HA_DRAIN_SKIP_PEER_CHECK": "1"}

    @staticmethod
    def prepare_existing_drain(root, shed=True):
        drain = root / "caddy-drain"
        drain.mkdir()
        (drain / "s2").write_text("full drain")
        (drain / "ai-drain.s2").write_text("soft drain")
        if shed:
            (drain / "shed.s2").write_text("CPU steal")
        (root / "zones").mkdir()
        (root / "zones" / "drain.s2").write_text("DNS drain")

    def assert_existing_drain(self, root, shed=True):
        self.assertEqual((root / "polls").read_text(), "0")
        self.assertFalse((root / "unexpected-exec").exists())
        for marker, content in (
            ("caddy-drain/s2", "full drain"),
            ("caddy-drain/ai-drain.s2", "soft drain"),
            ("zones/drain.s2", "DNS drain"),
        ):
            self.assertEqual((root / marker).read_text(), content)
        shed_marker = root / "caddy-drain/shed.s2"
        if shed:
            self.assertEqual(shed_marker.read_text(), "CPU steal")
        else:
            self.assertFalse(shed_marker.exists())

    def test_existing_full_drain_under_shed_skips_soft_drain(self):
        proc = self.run_wait(
            "leak", self.SOFT_ENV, verb="soft-drain",
            setup=self.prepare_existing_drain, inspect=self.assert_existing_drain,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("already drained at Caddy and DNS", proc.stdout)

    def test_stopped_app_skips_both_drains_only_if_isolated(self):
        for verb in ("soft-drain", "app-wait"):
            with self.subTest(verb=verb):
                proc = self.run_wait(
                    "stopped", self.SOFT_ENV, verb=verb,
                    setup=self.prepare_existing_drain, inspect=self.assert_existing_drain,
                )
                self.assertEqual(proc.returncode, 0, proc.stdout)
                self.assertIn("is stopped and s1 is serving", proc.stdout)
                proc = self.run_wait("stopped", self.SOFT_ENV, verb=verb)
                self.assertEqual(proc.returncode, 1, proc.stdout)
                self.assertIn("is not drained at both Caddy and DNS", proc.stdout)

    def test_existing_full_drain_without_shed_skips_soft_drain(self):
        proc = self.run_wait(
            "leak", self.SOFT_ENV, verb="soft-drain",
            setup=lambda root: self.prepare_existing_drain(root, shed=False),
            inspect=lambda root: self.assert_existing_drain(root, shed=False),
        )
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("already drained at Caddy and DNS", proc.stdout)

    def test_caddy_only_drain_refuses_soft_drain(self):
        def partial_drain(root):
            self.prepare_existing_drain(root, shed=False)
            (root / "zones" / "drain.s2").unlink()

        proc = self.run_wait("leak", self.SOFT_ENV, verb="soft-drain", setup=partial_drain)
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("drained at both Caddy and DNS", proc.stdout)

    def test_existing_full_drain_requires_a_serving_peer(self):
        def unavailable_peer(root):
            self.prepare_existing_drain(root, shed=False)
            for name, result in (("curl", 1), ("sleep", 0)):
                command = root / "bin" / name
                command.write_text(f"#!/bin/bash\nexit {result}\n")
                command.chmod(0o700)

        proc = self.run_wait(
            "leak", {**self.SOFT_ENV, "HA_DRAIN_SKIP_PEER_CHECK": "0"},
            verb="soft-drain", setup=unavailable_peer,
            inspect=lambda root: self.assert_existing_drain(root, shed=False),
        )
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("cannot reuse the existing drain", proc.stdout)

    def test_reapplying_full_drain_keeps_existing_markers(self):
        proc = self.run_wait(
            "leak", self.SOFT_ENV, verb="edge-on", args=("s2",),
            setup=self.prepare_existing_drain, inspect=self.assert_existing_drain,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout)

    def test_shed_prevents_soft_and_app_undrain_while_full_drain_is_active(self):
        for verb, args in (("soft-undrain", ()), ("app-undrain", ())):
            with self.subTest(verb=verb):
                proc = self.run_wait(
                    "leak", self.SOFT_ENV, verb=verb, args=args,
                    setup=self.prepare_existing_drain, inspect=self.assert_existing_drain,
                )
                self.assertEqual(proc.returncode, 1, proc.stdout)
                self.assertIn("held by CPU steal shedding", proc.stdout)

    def test_edge_off_lifts_deploy_drain_and_keeps_steal_shed_for_auto_return(self):
        def setup(root):
            self.prepare_existing_drain(root)
            (root / "caddy-drain" / "ai-drain.s2").write_text("2026-12-22T16:05:44Z\n")
            curl = root / "bin" / "curl"
            curl.write_text("#!/bin/sh\nprintf 'ready\\n200'\n")
            curl.chmod(0o700)
            systemd_run = root / "bin" / "systemd-run"
            systemd_run.write_text("#!/bin/sh\nexit 0\n")
            systemd_run.chmod(0o700)
            (root / "scripts" / "ha-edge-canary.sh").write_text("#!/bin/sh\nexit 0\n")
            (root / "scripts" / "ha-stage-next-assets.py").write_text("import sys; sys.exit(0)\n")
            sleep = root / "bin" / "sleep"
            sleep.write_text("#!/bin/sh\ntouch unexpected-sleep\n")
            sleep.chmod(0o700)

        def inspect(root):
            self.assertEqual((root / "caddy-drain" / "shed.s2").read_text(), "CPU steal")
            self.assertFalse((root / "caddy-drain" / "s2").exists())
            self.assertFalse((root / "caddy-drain" / "ai-drain.s2").exists())
            self.assertFalse((root / "zones" / "drain.s2").exists())
            self.assertFalse((root / "unexpected-sleep").exists())

        proc = self.run_wait(
            "leak",
            {**self.SOFT_ENV, "HA_PROBE_COOKIE_FILE": "/nonexistent/probe-cookie"},
            verb="edge-off", args=("s2", "--wait"),
            setup=setup, inspect=inspect,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("held peer-first by CPU steal shedding", proc.stdout)
        self.assertIn("held out of DNS by CPU steal shedding (returns automatically on release)", proc.stdout)

    def edge_off_with_app_request(self, scenario, inspect):
        def setup(root):
            (root / "zones").mkdir()
            (root / "caddy-drain").mkdir()
            (root / "caddy-drain" / "ai-drain.s2").write_text("soft drain")
            (root / "app-request").write_text("2026-12-28T11:26:30Z\n")
            (root / "scripts" / "ha-edge-canary.sh").write_text("exit 0\n")

        return self.run_wait(scenario, verb="edge-off", args=("s2",), setup=setup, inspect=inspect)

    def test_edge_off_lifts_an_app_drain_that_was_left_behind(self):
        def inspect(root):
            self.assertFalse((root / "app-request").exists())
            self.assertFalse((root / "caddy-drain" / "ai-drain.s2").exists())

        proc = self.edge_off_with_app_request("progress", inspect)
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("lifted the drain left since 2026-12-28T11:26:30Z", proc.stdout)

    def test_edge_off_fails_when_the_app_would_stay_in_drain(self):
        def inspect(root):
            self.assertTrue((root / "caddy-drain" / "ai-drain.s2").exists())

        for scenario in ("stuck", "unreadable"):
            with self.subTest(scenario=scenario):
                proc = self.edge_off_with_app_request(scenario, inspect)
                self.assertEqual(proc.returncode, 1, proc.stdout)
                self.assertIn("s2 stays as it is", proc.stdout)

    def test_app_undrain_fails_when_the_app_would_stay_in_drain(self):
        def requested(root):
            (root / "app-request").write_text("2026-12-28T11:26:30Z\n")

        proc = self.run_wait("stuck", verb="app-undrain", setup=requested)
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("s2 stays as it is", proc.stdout)
        self.assertNotIn("app: drain request removed", proc.stdout)

    def test_status_names_the_app_drain_in_one_line(self):
        def requested(root):
            (root / "app-request").write_text("2026-12-28T11:26:30Z\n")

        proc = self.run_wait("progress", verb="status", setup=requested)
        self.assertIn("app: drain for s2: ON since 2026-12-28T11:26:30Z", proc.stdout)
        proc = self.run_wait("progress", verb="status")
        self.assertIn("app: drain for s2: off", proc.stdout)

    def test_peer_edge_off_lifts_dns_drain_and_returns_ok_when_healthy_peer_is_shed(self):
        def setup(root):
            (root / "zones").mkdir()
            (root / "zones" / "drain.s1").write_text("DNS drain")
            curl = root / "bin" / "curl"
            curl.write_text("#!/bin/sh\nprintf 'HTTP/2 200\\r\\nX-HA-Shed: host-cpu-steal\\r\\n'\n")
            curl.chmod(0o700)
            sleep = root / "bin" / "sleep"
            sleep.write_text("#!/bin/sh\ntouch unexpected-sleep\n")
            sleep.chmod(0o700)

        def inspect(root):
            self.assertFalse((root / "zones" / "drain.s1").exists())
            self.assertFalse((root / "unexpected-sleep").exists())

        proc = self.run_wait("leak", verb="edge-off", args=("s1", "--wait"), setup=setup, inspect=inspect)
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("held out of DNS by CPU steal shedding (returns automatically on release)", proc.stdout)

    def test_peer_edge_off_wait_still_fails_when_shed_peer_is_unhealthy(self):
        def setup(root):
            (root / "zones").mkdir()
            (root / "zones" / "drain.s1").write_text("DNS drain")
            curl = root / "bin" / "curl"
            curl.write_text("#!/bin/sh\nexit 22\n")
            curl.chmod(0o700)
            sleep = root / "bin" / "sleep"
            sleep.write_text("#!/bin/sh\nexit 0\n")
            sleep.chmod(0o700)

        def inspect(root):
            self.assertFalse((root / "zones" / "drain.s1").exists())

        proc = self.run_wait("leak", verb="edge-off", args=("s1", "--wait"), setup=setup, inspect=inspect)
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("not back in this box's zone after 90 s", proc.stdout)

    def test_soft_abort_under_steal_shed_lifts_soft_markers_and_keeps_shed(self):
        def setup(root):
            drain = root / "caddy-drain"
            drain.mkdir()
            (drain / "shed.s2").write_text("CPU steal")

        def inspect(root):
            self.assertEqual((root / "caddy-drain" / "shed.s2").read_text(), "CPU steal")
            self.assertFalse((root / "caddy-drain" / "ai-drain.s2").exists())
            self.assertFalse((root / "drain-request").exists())

        proc = self.run_wait(
            "leak",
            {**self.SOFT_ENV, "HA_DRAIN_STALL": "999999", "HA_DRAIN_MAX_WAIT": "1"},
            verb="soft-drain",
            setup=setup,
            inspect=inspect,
        )
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("soft drain ceiling", proc.stdout)
        self.assertNotIn("held by CPU steal shedding", proc.stdout)

    def test_swap_waits_for_shed_then_requires_steady_readiness(self):
        for verb in ("swap", "soft-swap"):
            with self.subTest(verb=verb):
                def setup(root):
                    self.prepare_existing_drain(root)
                    (root / "scripts" / "ha-edge-canary.sh").write_text("echo canary >> steps\n")
                    for name, body in (
                        ("curl", "echo probe >> steps; printf 'ready\\n200'"),
                        ("sleep", """
if [ "$1" = 7 ]; then
  test -f caddy-drain/s2 && test -f zones/drain.s2 &&
    test ! -f zones/drain.s1 || exit 1
  echo wait >> steps
  count=$(grep -c '^wait$' steps)
  case "$count" in
    2|3) mv caddy-drain/shed.s2 released-shed ;;
  esac
fi
"""),
                        ("logger", 'printf "%s\\n" "$*" >> journal'),
                        ("systemd-run", "echo stage >> steps; touch caddy-drain/shed.s2"),
                        ("date", "if [ \"$*\" = '-u +%s' ]; then echo 60; else /bin/date \"$@\"; fi"),
                        ("awk", "echo 0"),
                    ):
                        path = root / "bin" / name
                        path.write_text(f"#!/bin/sh\n{body}\n")
                        path.chmod(0o700)

                def inspect(root):
                    self.assertFalse((root / "caddy-drain" / "s2").exists())
                    self.assertFalse((root / "caddy-drain" / "ai-drain.s2").exists())
                    self.assertFalse((root / "zones" / "drain.s2").exists())
                    self.assertEqual((root / "zones" / "drain.s1").exists(), verb == "swap")
                    self.assertEqual(
                        (root / "steps").read_text().splitlines(),
                        ["wait", "wait", "probe", "probe", "probe", "canary",
                         "stage", "wait", "probe", "probe", "probe", "canary"],
                    )
                    self.assertEqual((root / "journal").read_text().count(
                        "handoff waiting: target=s2 reason=cpu-steal-shed"), 2)

                proc = self.run_wait(
                    "leak", {"HA_SHED_SAMPLE_S": "7", "HA_PROBE_COOKIE_FILE": "/nonexistent/probe-cookie"},
                    verb=verb, args=("s2", "s1"), setup=setup, inspect=inspect,
                )
                self.assertEqual(proc.returncode, 0, proc.stdout)
                self.assertIn("CPU steal shed cleared", proc.stdout)

    def test_post_sweep_shed_check_retries_without_lifting_the_drain(self):
        for scenario, attempts, code, message in (
            ("once", 2, 0, "edge serves its own app"),
            ("lasting", 3, 1, "shed state unavailable; keeping the DNS drain"),
            ("shed", 1, 1, "held by CPU steal shedding; keeping the drain"),
            ("timeout", 3, 1, "shed state unavailable; keeping the DNS drain"),
        ):
            with self.subTest(scenario=scenario):
                def setup(root):
                    self.prepare_existing_drain(root, shed=False)
                    for name, body in (
                        ("curl", """
case "$*" in
  */robots.txt) printf 'HTTP/2 200\\r\\nX-HA-Upstream: peer-app:3000\\r\\n' ;;
  *'-D - -o /dev/null'*)
    test -f zones/drain.s2 && test -f caddy-drain/s2 || exit 1
    case "$*" in *'--max-time 6'*) ;; *) exit 1 ;; esac
    echo sample >> samples
    case "$SCENARIO" in
      once)
        if [ "$(wc -l < samples)" = 1 ]; then
          printf 'HTTP/2 503\\r\\nX-HA-Readiness: v1-renderer-cpu-steal\\r\\n'
        else
          printf 'HTTP/2 200\\r\\n'
        fi ;;
      lasting) printf 'HTTP/2 503\\r\\n' ;;
      shed) printf 'HTTP/2 503\\r\\nX-HA-Shed: host-cpu-steal\\r\\n' ;;
      timeout) printf 'HTTP/2 200\\r\\n'; exit 28 ;;
    esac ;;
  *) printf 'ready\\n200' ;;
esac
"""),
                        ("sleep", "test \"$1\" = 2 && echo retry >> retries"),
                    ):
                        path = root / "bin" / name
                        path.write_text(f"#!/bin/sh\n{body}\n")
                        path.chmod(0o700)

                def inspect(root):
                    self.assert_existing_drain(root, shed=False)
                    self.assertEqual(len((root / "samples").read_text().splitlines()), attempts)
                    retries = root / "retries"
                    self.assertEqual(len(retries.read_text().splitlines()) if retries.exists() else 0,
                                     attempts - 1)

                proc = self.run_wait(scenario, verb="require-serving-peer", setup=setup, inspect=inspect)
                self.assertEqual(proc.returncode, code, proc.stdout)
                self.assertIn(message, proc.stdout)

    def test_handoff_waits_for_peer_shed_and_requires_its_own_origin(self):
        for verb, args, marker in (
            ("soft-swap", ("s1", "s2"), "ai-drain.s2"),
            ("swap", ("s1", "s2"), "s2"),
            ("edge-on", ("s2",), "s2"),
        ):
            for scenario in ("ready", "unhealthy", "offline"):
                with self.subTest(verb=verb, scenario=scenario):
                    def setup(root):
                        (root / "zones").mkdir()
                        (root / "caddy-drain").mkdir()
                        for name, body in (
                            ("curl", """
case "$*" in
  */robots.txt) printf 'X-HA-Upstream: peer-app:3000\\r\\n' ;;
  *'-D - -o /dev/null'*)
    [ "$SCENARIO" != offline ] || exit 7
    if [ ! -f released ]; then
      printf 'HTTP/2 503\\r\\nX-HA-Shed: host-cpu-steal\\r\\n'
    else
      printf 'HTTP/2 200\\r\\n'
    fi
    ;;
  *) [ "$SCENARIO" = ready ] || exit 22; printf 'ready\\n200' ;;
esac
"""),
                            ("sleep", """
if [ "$1" = 7 ]; then
  test ! -f caddy-drain/s2 && test ! -f caddy-drain/ai-drain.s2 &&
    test ! -f zones/drain.s2 || exit 1
  touch released
fi
"""),
                            ("logger", "exit 0"),
                        ):
                            path = root / "bin" / name
                            path.write_text(f"#!/bin/sh\n{body}\n")
                            path.chmod(0o700)

                    def inspect(root):
                        self.assertEqual((root / "released").exists(), scenario != "offline")
                        self.assertEqual((root / "caddy-drain" / marker).exists(), scenario == "ready")
                        self.assertEqual(
                            (root / "zones" / "drain.s2").exists(),
                            scenario == "ready" and verb != "soft-swap",
                        )

                    proc = self.run_wait(
                        scenario, {"HA_SHED_SAMPLE_S": "7"},
                        verb=verb, args=args, setup=setup, inspect=inspect,
                    )
                    self.assertEqual(proc.returncode, 0 if scenario == "ready" else 1, proc.stdout)
                    expected = {
                        "ready": "edge serves its own app",
                        "unhealthy": "s2 keeps serving",
                        "offline": "shed state unavailable",
                    }
                    self.assertIn(expected[scenario], proc.stdout)

    def test_soft_drain_waits_for_the_old_run_and_keeps_the_marker(self):
        seen = {}
        proc = self.run_wait("progress", self.SOFT_ENV, verb="soft-drain",
                             inspect=lambda root: seen.update(
                                 marker=(root / "caddy-drain" / "ai-drain.s2").exists()))
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("new AI runs for s2 start on s1", proc.stdout)
        self.assertIn("soft drain: no AI work from before it is left", proc.stdout)
        # The full drain (edge-on) follows; edge-off / swap lift the marker.
        self.assertTrue(seen["marker"])

    def test_soft_drain_leak_aborts_and_lifts_the_marker(self):
        seen = {}
        proc = self.run_wait("leak", self.SOFT_ENV, verb="soft-drain",
                             inspect=lambda root: seen.update(
                                 marker=(root / "caddy-drain" / "ai-drain.s2").exists()))
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("soft drain stalled", proc.stdout)
        self.assertIn("next.loop=loop-leak", proc.stdout)
        self.assertFalse(seen["marker"])

    def test_soft_drain_is_skipped_on_an_edge_without_the_route(self):
        seen = {}
        proc = self.run_wait("leak", {"HA_AI_DRAIN_SUPPORTED": "0"}, verb="soft-drain",
                             inspect=lambda root: seen.update(
                                 marker=(root / "caddy-drain" / "ai-drain.s2").exists()))
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("soft drain skipped", proc.stdout)
        self.assertFalse(seen["marker"])


class CaddyReplaceShellTest(DrainShellFixture):
    """The only scripted Caddy recreate refuses while the node takes traffic."""

    ENV = {"HA_CADDY_COMPOSE_DIR": "/srv/edge", "HA_CADDY_COMPOSE_FILES": "a.yml,b.yml", "HA_CADDY_SERVICE": "caddy"}

    @staticmethod
    def logging_docker(root):
        real = root / "bin" / "docker"
        real.rename(root / "bin" / "docker.real")
        real.write_text(
            '#!/bin/bash\necho "$*" >> "$FIXTURE_ROOT/docker.log"\nexec "$FIXTURE_ROOT/bin/docker.real" "$@"\n'
        )
        real.chmod(0o700)

    @staticmethod
    def evidence_job(root, body="exit 0"):
        path = root / "bin" / "systemctl"
        path.write_text(f'#!/bin/sh\necho "systemctl $*" >> "$FIXTURE_ROOT/docker.log"\n{body}\n')
        path.chmod(0o700)

    def drained(self, root):
        drain = root / "caddy-drain"
        drain.mkdir()
        (drain / "s2").write_text("full drain")
        (root / "zones").mkdir()
        (root / "zones" / "drain.s2").write_text("DNS drain")
        self.logging_docker(root)
        self.evidence_job(root)

    def test_refuses_when_the_node_is_not_drained(self):
        proc = self.run_wait("progress", self.ENV, verb="caddy-recreate", setup=self.logging_docker)
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("not drained at both Caddy and DNS", proc.stdout)

    def test_refuses_while_clients_are_connected(self):
        proc = self.run_wait(
            "progress", {**self.ENV, "HA_CADDY_CONN_CMD": "echo 198.51.100.7:51000; echo 192.0.2.1:443"},
            verb="caddy-recreate", setup=self.drained,
            inspect=lambda root: self.assertNotIn("stop", (root / "docker.log").read_text() if (root / "docker.log").exists() else ""),
        )
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("1 client connection(s) still open", proc.stdout)

    def test_stops_gracefully_then_recreates_from_the_compose_files(self):
        seen = {}

        def log(root):
            seen["docker"] = (root / "docker.log").read_text()

        proc = self.run_wait(
            "progress", {**self.ENV, "HA_CADDY_CONN_CMD": "echo 192.0.2.1:443; echo 127.0.0.1:443; echo 192.0.2.2:443"},
            verb="caddy-recreate", setup=self.drained, inspect=log,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout)
        lines = seen["docker"].splitlines()
        stop = next(i for i, line in enumerate(lines) if line.startswith("stop -t 900 caddy"))
        up = next(i for i, line in enumerate(lines) if line.startswith("compose --project-directory /srv/edge -f a.yml -f b.yml up -d --no-deps --force-recreate caddy"))
        self.assertLess(stop, up)
        # The log goes with the container: a whole run has to read it first.
        collected = [i for i, line in enumerate(lines) if line == "systemctl start ha-host-evidence.service"]
        self.assertEqual(len(collected), 2)
        self.assertLess(collected[-1], stop)

    def test_a_missing_or_failed_evidence_job_does_not_stop_the_recreate(self):
        for body, message in (
            ("exit 1", "no evidence job here"),
            ('[ "$1" = cat ]', "evidence job failed"),
        ):
            with self.subTest(message=message):
                def setup(root, body=body):
                    self.drained(root)
                    self.evidence_job(root, body)

                proc = self.run_wait(
                    "progress", {**self.ENV, "HA_CADDY_CONN_CMD": "echo 127.0.0.1:443"},
                    verb="caddy-recreate", setup=setup,
                )
                self.assertEqual(proc.returncode, 0, proc.stdout)
                self.assertIn(message, proc.stdout)
                self.assertIn("recreated", proc.stdout)

    def test_conns_wait_succeeds_once_clients_are_gone_and_fails_when_they_stay(self):
        counter = "f=$FIXTURE_ROOT/n; n=$(cat $f 2>/dev/null || echo 0); echo $((n+1)) > $f; if [ $n -lt 3 ]; then echo 198.51.100.7:1; fi"
        proc = self.run_wait(
            "progress", {"HA_CADDY_CONN_CMD": counter, "HA_DRAIN_STABLE": "0"}, verb="caddy-conns-wait",
        )
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("no client connection left", proc.stdout)
        stuck = self.run_wait(
            "progress", {"HA_CADDY_CONN_CMD": "echo 198.51.100.7:1", "HA_DRAIN_STALL": "1"}, verb="caddy-conns-wait",
        )
        self.assertEqual(stuck.returncode, 1, stuck.stdout)
        self.assertIn("did not fall", stuck.stdout)


class ReadinessProbeShellTest(unittest.TestCase):
    def test_watchdog_and_drain_expect_credential_free_readiness(self):
        drain = (HERE / "ha-node-drain.sh").read_text().replace("/etc/ha-failover/ha.env", "/dev/null")
        watchdog = (HERE.parent / "ha/failover/ha-failover.sh").read_text()
        watchdog = watchdog.split('case "${1:-status}" in')[0].replace(
            'CONF="${HA_NODE_ENV:-/etc/ha-failover/ha.env}"', "CONF=/dev/null"
        ) + "\napp_probe\n"
        curl = r'''curl() {
    local options=-fs writeout='%{http_code}'
    if [ "$EXPECT_WATCHDOG" = yes ]; then
        options=-s
        writeout='\n%{http_code}|%{time_connect}|%header{x-ha-readiness}|%header{x-ha-readiness-detail}|%header{x-ha-readiness-sample-at}'
    fi
    [ "$1" = "$options" ] && [ "$2" = --max-time ] && [ "$3" = 6 ] || return 90
    shift 3
    [ "$1" = --noproxy ] && [ "$2" = '*' ] || return 90
    shift 2
    [ "$1" = -A ] && [ "$2" = unbottled-ha-probe/1 ] || return 90
    shift 2
    [ "$1" = -w ] && [ "$2" = "$writeout" ] || return 90
    shift 2
    if [ "$EXPECT_PUBLIC" = yes ]; then
        [ "$1" = --resolve ] && [ "$2" = example.com:443:192.0.2.1 ] || return 90
        shift 2
        [ "$#" = 1 ] && [ "$1" = https://example.com/_ha/ready ] || return 90
    else
        [ "$#" = 1 ] && [ "$1" = http://127.0.0.1:3100/_ha/ready ] || return 90
    fi
    if [ "$EXPECT_WATCHDOG" = yes ]; then
        printf '%s\n\n%s|0.001000|v1-ready|renderer-http-200' "$BODY" "$STATUS"
    else
        printf '%s\n%s' "$BODY" "$STATUS"
    fi
    return "$CURL_EXIT"
}
'''
        with tempfile.TemporaryDirectory() as work:
            env = {
                **os.environ,
                "HA_NODE": "s2", "HA_PEER": "s1", "HA_SELF_PUBLIC": "192.0.2.2",
                "HA_PEER_PUBLIC": "192.0.2.1", "HA_PEER_WG": "192.0.2.1",
                "HA_STATE_DIR": work, "HA_APP_LOCAL_URL": "http://127.0.0.1:3100",
                "HA_PROBE_HOST": "example.com", "HA_PROBE_PATH": "/api/en-US/credits",
            }
            for script, args, public in (
                (drain, ["local-probe"], "no"),
                (drain, ["probe", "s1"], "yes"),
                (watchdog, [], "no"),
            ):
                for body, status, curl_exit, expected in (
                    ("ready", "200", "0", 0),
                    ("ready", "307", "0", 1),
                    ("ready", "503", "22", 1),
                    ("unavailable", "200", "0", 1),
                    ('{"success":true}', "200", "0", 1),
                ):
                    with self.subTest(args=args, body=body, status=status):
                        proc = subprocess.run(
                            ["bash", "-c", curl + script, "fixture", *args],
                            env={
                                **env, "EXPECT_PUBLIC": public, "BODY": body,
                                "EXPECT_WATCHDOG": "yes" if not args else "no",
                                "STATUS": status, "CURL_EXIT": curl_exit,
                            },
                            capture_output=True, text=True, timeout=5,
                        )
                        self.assertEqual(proc.returncode, expected, proc.stderr)


if __name__ == "__main__":
    unittest.main()
