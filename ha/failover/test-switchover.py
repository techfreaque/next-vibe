"""Offline Q104 rules. All remote, container and database operations are fakes."""
import asyncio
import importlib.util
import datetime
import http.server
import io
import json
import os
import subprocess
import tempfile
import threading
import time
import unittest
from unittest.mock import patch
from pathlib import Path

BASE = Path(__file__).resolve().parent


def load(path):
    module = importlib.util.spec_from_file_location(path.stem, path)
    loaded = importlib.util.module_from_spec(module)
    module.loader.exec_module(loaded)
    return loaded


w = load(BASE / "witness.py")
gate = load(BASE.parent / "edge-lb/switchover-gate.py")
warm = load(BASE.parent / "edge-lb/prewarm-s2.py")
NODES = {str(i): ["", "", "", "", f"AS{100+i}"] for i in range(4)}
DOWN = {name: [{"error": "Connection timed out"}] for name in NODES}


class WitnessTests(unittest.TestCase):
    def test_check_host_receives_an_identifiable_client(self):
        with patch.object(w, "urlopen", return_value=io.BytesIO(b'{"ok":1}')) as opened:
            self.assertEqual(w.request("check-result/example", 3), {"ok": 1})
        request = opened.call_args.args[0]
        self.assertEqual(request.get_header("Accept"), "application/json")
        self.assertTrue(request.get_header("User-agent").startswith("next-vibe-ha/"))
        self.assertEqual(opened.call_args.kwargs["timeout"], 3)

    def test_quorum(self):
        self.assertEqual(w.classify(NODES, DOWN), "down")
        for bad in (None, [{}], [{"message": "probe failed"}], [{"error": "monitor unavailable"}]):
            self.assertEqual(w.classify(NODES, {**DOWN, "0": bad}), "unknown")
        self.assertEqual(w.classify(NODES, {**DOWN, "0": [{"time": 0.01}]}), "up")
        self.assertEqual(w.classify(NODES, dict(list(DOWN.items())[:3])), "unknown")
        self.assertEqual(w.classify(dict.fromkeys(NODES, NODES["0"]), DOWN), "unknown")

    def test_fast_and_timeout(self):
        for verdict, samples, duration in [
            ("down", [DOWN], 0),
            ("up", [{**DOWN, "0": None}, {**DOWN, "0": [{"time": 0.1}]}], 2),
            ("unknown", [{}] * 12, 24),
        ]:
            replies = iter([{"ok": 1, "request_id": "abc", "nodes": NODES}, *samples])
            elapsed = [0]
            def sleep(seconds):
                elapsed[0] += seconds
            self.assertEqual(w.witness("192.0.2.1", lambda p, t: next(replies), lambda: elapsed[0], sleep), verdict)
            self.assertEqual(elapsed[0], duration)


class GateTests(unittest.IsolatedAsyncioTestCase):
    async def test_limit_deadline_disconnect_and_release(self):
        with tempfile.TemporaryDirectory() as tmp:
            work = Path(tmp)
            admit = gate.Gate(work, limit=1, timeout=.3)
            admit.marker.touch()
            server = await asyncio.start_unix_server(admit.handle, str(work / "socket"))
            async with server:
                async def connect():
                    reader, writer = await asyncio.open_unix_connection(str(work / "socket"))
                    writer.write(b"GET /admit HTTP/1.1\r\nHost: test\r\n\r\n")
                    await writer.drain()
                    return reader, writer
                waiter, writer = await connect()
                await asyncio.sleep(.05)
                second, extra = await connect()
                self.assertIn(b"503 Service Unavailable", await second.read())
                extra.close()
                self.assertIn(b"Retry-After: 1", await waiter.read())
                writer.close()
                abandoned, writer = await connect()
                writer.close()
                await writer.wait_closed()
                await asyncio.sleep(.12)
                self.assertEqual(admit.waiters, 0)
                waiting, writer = await connect()
                admit.marker.rename(work / "released")
                self.assertIn(b"204 No Content", await waiting.read())
                writer.close()


class ConfigTests(unittest.TestCase):
    def test_warm_creation_with_default_standby_role(self):
        source = {"Image": "fixture", "Config": {"Env": ["DATABASE_URL=postgres://u:p@192.0.2.1/d",
                  "MINIO_ROOT_USER=x", "MINIO_ROOT_PASSWORD=y"]}}
        with patch.object(Path, "read_text", return_value=(
                    "HA_NODE=s2\nHA_APP_CONTAINER=next-vibe-app-ha\nHA_LOCAL_PG=next-vibe-pg-replica\n"
                    "HA_PEER_WG=192.0.2.1\nHA_LOCAL_REDIS_URL=redis://next-vibe-redis:6379\n"
                    "HA_LOCAL_S3_ENDPOINT=http://next-vibe-minio:9000\n"
                )), patch.object(Path, "is_file", return_value=True), \
                patch.object(warm.subprocess, "check_output", side_effect=["node=s2 role=standby pg=standby ts=1", json.dumps([source]), b"t"]), \
                patch.object(warm.subprocess, "run") as run:
            warm.main()
        self.assertIn("http://localhost/containers/create?name=next-vibe-ha-warm", run.call_args_list[0].args[0])
        self.assertEqual(run.call_args_list[-1].args[0][-1], "ha-app-readiness@next-vibe-ha-warm")

    def test_warm_target(self):
        base = {"DATABASE_URL": "postgres://u:a%40b@192.0.2.1:5454/d?sslmode=prefer",
                "MINIO_ROOT_USER": "fixture", "MINIO_ROOT_PASSWORD": "fixture-key",
                "PUBLIC_SETTING": "retain", "S3_ACCESS_KEY_ID": "remote"}
        def prepare():
            return warm.prepare(
                {"Config": {"Env": [k + "=" + v for k, v in base.items()]}},
                "192.0.2.1", "redis://next-vibe-redis:6379", "http://next-vibe-minio:9000",
            )
        out = prepare()
        self.assertEqual(out["DATABASE_URL"], "postgres://u:a%40b@pg-replica:5432/d?sslmode=prefer")
        self.assertEqual(out["PUBLIC_SETTING"], "retain")
        self.assertEqual(out["S3_ACCESS_KEY_ID"], "fixture")
        self.assertIn("next-vibe-redis", out["REDIS_URL"])
        base["DATABASE_URL"] = "postgres://u:pw@localhost/db"
        with self.assertRaises(ValueError):
            prepare()


class PromotionTests(unittest.TestCase):
    def test_s1_role_probe_records_exit_without_waiting_for_a_trace(self):
        script = (BASE / "ha-failover.sh").read_text().split('case "${1:-status}" in')[0]
        script += '''
role() { echo primary; }
peer_ssh() { return "$FIXTURE_PEER_EXIT"; }
watch_s1
watch_s1
'''
        with tempfile.TemporaryDirectory() as tmp:
            for exit_code in (0, 124, 255):
                with self.subTest(exit_code=exit_code):
                    state = Path(tmp) / str(exit_code)
                    env = {
                        **os.environ,
                        "HA_NODE_ENV": "/dev/null", "HA_NODE": "s1",
                        "HA_PEER_WG": "192.0.2.1", "HA_PEER_PUBLIC": "192.0.2.1",
                        "HA_SELF_PUBLIC": "192.0.2.2", "HA_STATE_DIR": str(state),
                        "HA_PATH_TRACE_BIN": str(state / "unavailable"),
                        "FIXTURE_PEER_EXIT": str(exit_code),
                    }
                    result = subprocess.run(
                        ["bash", "-c", script], capture_output=True, text=True, env=env, check=True,
                    )
                    self.assertEqual(result.stdout.count(f"peerProbeExit={exit_code}"), 1)

    def run_planned(self, hold=True, proof="s1-fenced 123 4 F/123", replay=True, args=None):
        with tempfile.TemporaryDirectory() as tmp:
            work = Path(tmp)
            if hold:
                (work / "hold").write_text("fixture")
            script = (BASE / "ha-failover.sh").read_text().split('case "${1:-status}" in')[0]
            script = script.replace('CONF=/etc/ha-failover/ha.env', 'CONF=/dev/null')
            script += r'''
docker() { exit 90; }; ssh() { exit 91; }
pg_q() { case "$1" in
  *pg_control_system*) echo "$1" > "$STATE_DIR/checked"; echo "$REPLAY" ;;
  *) echo t ;;
esac; }
peer_ssh() { [ "$1" = fence-proof ] && echo "$PROOF"; }
promote_pg() { touch "$STATE_DIR/pg-promote"; }
switch_app_local() { :; }; app_probe() { :; }; dns_failover() { :; }; alert() { :; }
cmd_promote "$@"
'''
            env = {**os.environ, "HA_NODE": "s2", "HA_LOCAL_PG": "fixture",
                   "HA_PEER_WG": "192.0.2.1", "HA_PEER_PUBLIC": "192.0.2.1", "HA_SELF_PUBLIC": "192.0.2.2",
                   "HA_CADDY_DRAIN_DIR": tmp, "HA_STATE_DIR": tmp, "PROOF": proof, "REPLAY": "t" if replay else "f"}
            args = ["--planned", "--target-lsn=F/110", "--yes"] if args is None else args
            proc = subprocess.run(["bash", "-c", script, "fixture", *args], capture_output=True, env=env, timeout=5)
            query = work / "checked"
            return proc.returncode, (work / "pg-promote").exists(), query.read_text() if query.exists() else ""

    def test_fixed_barrier_and_shutdown_fence(self):
        rc, promoted, query = self.run_planned()
        self.assertEqual((rc, promoted), (0, True))
        for fragment in ["= '123'", "= 4", ">= 'F/110'::pg_lsn", "> 'F/123'::pg_lsn"]:
            self.assertIn(fragment, query)
        for values in [{"hold": False}, {"proof": ""}, {"proof": "s1-fenced 123 4 INVALID"},
                       {"replay": False}, {"args": ["--planned", "--force", "--target-lsn=F/110", "--yes"]}]:
            rc, promoted, _ = self.run_planned(**values)
            self.assertNotEqual(rc, 0)
            self.assertFalse(promoted)

    def test_app_heal_check_skips_cpu_steal_pause(self):
        script = (BASE / "ha-failover.sh").read_text().split('case "${1:-status}" in')[0]
        script = script.replace('CONF=/etc/ha-failover/ha.env', 'CONF=/dev/null')
        script += r'''
role() { echo primary; }
docker() {
  case "$1:$2" in
    inspect:-f)
      if [[ "$3" == *State.Running* ]]; then echo true; else echo "2020-01-01T00:00:00Z"; fi ;;
    exec:*) return 1 ;;
    *) return 90 ;;
  esac
}
app_probe() {
  APP_PROBE_READINESS="$TEST_READINESS"
  APP_PROBE_RECEIPT="probeStartedAt=2026-12-22T21:15:02.899Z curlExit=0 probeStatus=503 probePhase=http readiness=$TEST_READINESS"
  return 1
}
wg_link_degraded() { return 1; }
app_db_ok() { return 0; }
log() { printf '%s\n' "$*" >> "$STATE_DIR/log"; }
app_heal_check
'''
        for readiness, expect_bad_since, expect_fragment in (
            ("v1-renderer-cpu-steal", False, "app probe paused by host CPU steal: not counting towards self-heal"),
            ("v1-renderer-unavailable", True, "app probe failing while its database answers"),
        ):
            with self.subTest(readiness=readiness), tempfile.TemporaryDirectory() as tmp:
                work = Path(tmp)
                if not expect_bad_since:
                    (work / "app-bad-since").write_text("1700000000")
                env = {**os.environ, "HA_NODE": "s1", "HA_APP_HEAL": "1",
                       "HA_PEER_WG": "192.0.2.1", "HA_PEER_PUBLIC": "192.0.2.1", "HA_SELF_PUBLIC": "192.0.2.2",
                       "HA_STATE_DIR": tmp, "HA_CADDY_DRAIN_DIR": tmp,
                       "TEST_READINESS": readiness}
                proc = subprocess.run(["bash", "-c", script], capture_output=True, env=env, timeout=5)
                self.assertEqual(proc.returncode, 0, proc.stderr.decode())
                self.assertEqual((work / "app-bad-since").exists(), expect_bad_since)
                self.assertIn(expect_fragment, (work / "log").read_text())

    def test_a_stop_lets_the_running_round_and_sample_finish(self):
        script = (BASE / "ha-failover.sh").read_text().split('case "${1:-status}" in')[0]
        script = script.replace('CONF=/etc/ha-failover/ha.env', 'CONF=/dev/null')
        script += r'''
APP_DB_URL_FILE="$STATE_DIR/url"; LOCAL_PG=db; INTERVAL=30
role() { echo standby; }
HA_WG_ENDPOINTS=x
wg_path_check() { :; }
pg_conn_check() { :; }
app_heal_check() { :; }
sample_app_db_path() { sleep 1; echo done > "$STATE_DIR/sample"; }
watch_s2() {
  echo "$(cat "$STATE_DIR/rounds" 2>/dev/null)started " > "$STATE_DIR/rounds"
  sleep "$ROUND"
  echo "$(cat "$STATE_DIR/rounds")answered " > "$STATE_DIR/rounds"
}
log() { :; }
cmd_watch
'''
        # Stopped inside a round, and stopped in the pause between two rounds.
        for round_seconds in ("0.6", "0"):
            with self.subTest(round_seconds=round_seconds), tempfile.TemporaryDirectory() as tmp:
                work = Path(tmp)
                (work / "url").write_text("x")
                env = {**os.environ, "HA_NODE": "s2", "ROUND": round_seconds,
                       "HA_PEER_WG": "192.0.2.1", "HA_PEER_PUBLIC": "192.0.2.1", "HA_SELF_PUBLIC": "192.0.2.2",
                       "HA_STATE_DIR": tmp, "HA_CADDY_DRAIN_DIR": tmp}
                proc = subprocess.Popen(["bash", "-c", script], env=env)
                time.sleep(0.3)
                proc.terminate()
                self.assertEqual(proc.wait(timeout=5), 0)
                self.assertEqual((work / "rounds").read_text().split(), ["started", "answered"])
                self.assertEqual((work / "sample").read_text(), "done\n")

    def test_a_stop_inside_a_nested_substitution_is_no_syntax_error(self):
        script = (BASE / "ha-failover.sh").read_text().split('case "${1:-status}" in')[0]
        script = script.replace('CONF=/etc/ha-failover/ha.env', 'CONF=/dev/null')
        script += r'''
INTERVAL=30
role() { echo standby; }
pg_conn_check() { :; }
app_heal_check() { :; }
log() { :; }
pg_q() { echo "$1"; }
watch_s2() {
  for _ in {1..400}; do
    if [ "$(pg_q "select ((select status||':'||(extract(epoch from now()) < ${X:-60}) from r),'none')")" = ok ]; then :; fi
  done
  echo done > "$STATE_DIR/round"
}
cmd_watch
'''
        with tempfile.TemporaryDirectory() as tmp:
            env = {**os.environ, "HA_NODE": "s2", "HA_WG_ENDPOINTS": "",
                   "HA_PEER_WG": "192.0.2.1", "HA_PEER_PUBLIC": "192.0.2.1", "HA_SELF_PUBLIC": "192.0.2.2",
                   "HA_STATE_DIR": tmp, "HA_CADDY_DRAIN_DIR": tmp}
            proc = subprocess.Popen(["bash", "-c", script], env=env, stderr=subprocess.PIPE)
            time.sleep(0.1)
            # Many signals, because one rarely meets the moment of the parsing.
            while proc.poll() is None:
                proc.terminate()
                time.sleep(0.001)
            self.assertEqual((proc.returncode, proc.stderr.read()), (0, b""))
            proc.stderr.close()
            self.assertEqual((Path(tmp) / "round").read_text(), "done\n")

    def test_durable_fence(self):
        script = (BASE / "ha-peer-cmd.sh").read_text().split('case "${SSH_ORIGINAL_COMMAND')[0]
        script = script.replace('/etc/ha-failover/ha.env', '/dev/null')
        script += r'''
docker() {
  case "$1:$2" in
    update:*|stop:*) return "$STOP_RC" ;;
    inspect:-f) if [[ "$3" == *RestartPolicy* ]]; then echo "$STOPPED"; else echo image; fi ;;
    run:*) printf '%s\n' 'Database system identifier: 123' "Database cluster state: $CLUSTER" \
      'Latest checkpoint location: F/124' "Latest checkpoint's TimeLineID: 4" ;;
    *) return 90 ;;
  esac
}
logger() { :; }
fence_self && fence_proof
'''
        for stop_rc, stopped, cluster, ok in [(0, "exited no", "shut down", True), (1, "exited no", "shut down", False),
                                             (0, "exited always", "shut down", False), (0, "exited no", "in production", False)]:
            with tempfile.TemporaryDirectory() as tmp:
                env = {**os.environ, "HA_STATE_DIR": tmp, "HA_NODE": "s1", "HA_LOCAL_PG": "prod-postgres",
                       "HA_FENCE_CONTAINERS": "next-vibe-app prod-postgres", "STOP_RC": str(stop_rc),
                       "STOPPED": stopped, "CLUSTER": cluster}
                result = subprocess.run(["bash", "-c", script], capture_output=True, env=env, timeout=5)
                self.assertEqual(result.returncode == 0, ok)
                self.assertEqual(result.stdout.strip() == b"s1-fenced 123 4 F/124", ok)


class WireGuardReceiptTests(unittest.TestCase):
    def run_path(self, steps):
        """Runs `steps` against a fake tunnel. `answers` lists the addresses that reply."""
        script = (BASE / "ha-failover.sh").read_text().split('case "${1:-status}" in')[0]
        script = script.replace('CONF=/etc/ha-failover/ha.env', 'CONF=/dev/null')
        script += r"""
set -e
HA_WG_ENDPOINTS='[2001:db8::1]:51820 192.0.2.1:51820'
current='[2001:db8::1]:51820'
test_now=1000
answers=''
date() { echo "$test_now"; }
wg() {
  case "$1:$3" in
    show:peers) echo peer ;;
    show:latest-handshakes) echo "peer 990" ;;
    show:endpoints) echo "peer $current" ;;
    set:peer) current="$6"; echo "set $6" ;;
    *) return 90 ;;
  esac
}
ping() { [[ " $answers " == *" ${*: -1} "* ]]; }
path_trace() { :; }
alert() { printf '%s\n%s\n' "$1" "$2"; }
round() { wg_path_check; wait; }
""" + steps
        with tempfile.TemporaryDirectory() as tmp:
            env = {**os.environ, "HA_NODE": "s2", "HA_PEER_WG": "192.0.2.5",
                   "HA_PEER_PUBLIC": "192.0.2.1", "HA_SELF_PUBLIC": "192.0.2.2",
                   "HA_STATE_DIR": tmp}
            result = subprocess.run(
                ["bash", "-c", script], capture_output=True, text=True, env=env, timeout=5
            )
        self.assertEqual(result.returncode, 0, result.stderr)
        return result.stdout

    def test_a_dead_path_is_left_as_soon_as_the_other_one_answers(self):
        out = self.run_path("""
answers='192.0.2.1'
round; echo first-miss; test_now=1001; round
answers='192.0.2.1 192.0.2.5'; round; round
""")
        self.assertLess(out.index("first-miss"), out.index("set 192.0.2.1:51820"))
        self.assertIn("wg-switch\n[2001:db8::1]:51820 → 192.0.2.1:51820", out)
        self.assertIn("2 probes in a row lost to 192.0.2.5, 192.0.2.1 answers", out)
        self.assertIn("downSeconds=1 handshakeAgeSeconds=11 endpointSwitchIntervalSeconds=30", out)
        self.assertEqual(out.count("wg-ok\npeerEndpoint=192.0.2.1:51820 fullMtuProbe=passed"), 1)

    def test_without_any_answer_it_waits_before_it_tries_the_other_path(self):
        out = self.run_path("""
round; test_now=1014; round; echo at-14s; test_now=1015; round; test_now=1016; round; round
""")
        self.assertLess(out.index("at-14s"), out.index("set 192.0.2.1:51820"))
        self.assertEqual(out.count("set "), 1)

    def test_a_peer_that_switched_first_is_not_switched_back(self):
        out = self.run_path("""
answers='2001:db8::1 192.0.2.1'
round; current='192.0.2.1:51820'; round; answers="$answers 192.0.2.5"; round
""")
        self.assertNotIn("set ", out)

    def test_a_pause_of_this_machine_is_no_dead_path(self):
        out = self.run_path("""
round
ping() { [[ "${*: -1}" != 192.0.2.5 ]] || { misses=$((${misses:-0} + 1)); [ "$misses" -gt 1 ]; }; }
round; round
""")
        self.assertNotIn("set ", out)

    def test_a_domain_at_hosttech_leaves_a_dead_node(self):
        script = (BASE / "ha-failover.sh").read_text().split('case "${1:-status}" in')[0]
        script += r'''
internet_ok() { [ -z "${offline:-}" ]; }
edge_serves() { [[ " $serving " == *" $2 "* ]]; }
hosttech_point() { [ -z "${broken:-}" ] || { echo "HTTP Error 401"; return 1; }; echo "SET $1 $2" >&3; echo done; }
alert() { echo "MAIL $1" >&3; }
exec 3>&1 >/dev/null
rounds() { local i; for i in $(seq 1 "$1"); do follow_hosttech_zones; done; }
S1=192.0.2.1 S2=192.0.2.2
HA_HOSTTECH_ZONES="a.example=7 b.example=8 c.example=9@both"
serving="$S1 $S2"; rounds 6; echo "-- both up" >&3
serving="$S1"; rounds 9; echo "-- s2 dead" >&3
serving="$S2"; rounds 3; serving="$S1 $S2"; rounds 1; serving="$S2"; rounds 3; echo "-- s1 blinks" >&3
rounds 5; echo "-- s1 dead" >&3
offline=1; serving="$S1"; rounds 9; offline=""; serving=""; rounds 9; echo "-- nothing known" >&3
broken=1; serving="$S1"; rounds 6; echo "-- key refused" >&3
broken=""; rounds 1; echo "-- s1 back" >&3
'''
        with tempfile.TemporaryDirectory() as tmp:
            env = {**os.environ, "HA_NODE": "s2", "HA_PEER_WG": "192.0.2.5",
                   "HA_PEER_PUBLIC": "192.0.2.1", "HA_SELF_PUBLIC": "192.0.2.2",
                   "HA_STATE_DIR": tmp, "HA_NODE_ENV": "/dev/null"}
            result = subprocess.run(
                ["bash", "-c", script], capture_output=True, text=True, env=env, timeout=20
            )
        self.assertEqual(result.stdout.splitlines(), [
            "SET 7 192.0.2.1", "SET 8 192.0.2.1", "-- both up",
            "-- s2 dead",
            "-- s1 blinks",
            "SET 7 192.0.2.2", "SET 8 192.0.2.2", "-- s1 dead",
            "-- nothing known",
            "MAIL zone", "MAIL zone", "-- key refused",
            "SET 7 192.0.2.1", "SET 8 192.0.2.1", "-- s1 back",
        ], result.stderr)

    def run_functions(self, body, **settings):
        script = (BASE / "ha-failover.sh").read_text().split('case "${1:-status}" in')[0]
        with tempfile.TemporaryDirectory() as tmp:
            env = {**os.environ, "HA_NODE": "s2", "HA_PEER_WG": "192.0.2.5",
                   "HA_PEER_PUBLIC": "192.0.2.1", "HA_SELF_PUBLIC": "192.0.2.2",
                   "HA_STATE_DIR": tmp, "HA_NODE_ENV": "/dev/null", "SITES": tmp, **settings}
            result = subprocess.run(
                ["bash", "-c", script + body], capture_output=True, text=True, env=env, timeout=20
            )
        return result.stdout.splitlines(), result.stderr

    def test_a_domain_can_prefer_server_2(self):
        found, errors = self.run_functions(r'''
internet_ok() { :; }
edge_serves() { [[ " $serving " == *" $2 "* ]]; }
hosttech_point() { echo "SET $1 $2" >&3; }
exec 3>&1 >/dev/null
rounds() { local i; for i in 1 2 3 4 5; do follow_hosttech_zones; done; }
serving="$PEER_PUBLIC $SELF_PUBLIC"; rounds; echo "-- both up" >&3
serving="$PEER_PUBLIC"; rounds; echo "-- s2 edge down" >&3
serving="$PEER_PUBLIC $SELF_PUBLIC"; rounds
''', HA_HOSTTECH_ZONES="a.example=7@s2")
        self.assertEqual(found, ["SET 7 192.0.2.2", "-- both up", "SET 7 192.0.2.1",
                                 "-- s2 edge down", "SET 7 192.0.2.2"], errors)

    def test_a_missing_website_is_one_mail_in_the_daytime(self):
        found, errors = self.run_functions(r'''
mkdir "$SITES/shop"; printf 'SITE_DOMAIN=shop.test\nSITE_NAME=Shop\nSITE_HEALTH_PATH=/de-DE\n' > "$SITES/shop/.env.site"
HA_SITES="shop=$SITES/shop"
curl() { printf %s "$answer"; }
date() { case "$*" in +%s) echo "$clock" ;; +%-H) echo "$oclock" ;; *) command date "$@" ;; esac; }
alert() { echo "MAIL $1 ${2%%$'\n'*}" >&3; }
exec 3>&1 >/dev/null
clock=1000 oclock=9 answer=200; watch_sites
answer=302; watch_sites; clock=1899; watch_sites; echo "-- 15 minutes" >&3
clock=1900 oclock=3; watch_sites; oclock=20; watch_sites; echo "-- night" >&3
oclock=8; watch_sites; watch_sites; echo "-- day" >&3
answer=200; watch_sites; watch_sites
''')
        self.assertEqual(found, ["-- 15 minutes", "-- night", "MAIL site-down Shop page", "-- day",
                                 "MAIL site-ok Shop page"], errors)

    def test_websites_follow_the_promoted_database(self):
        found, errors = self.run_functions(r'''
for site in shop docs; do mkdir "$SITES/$site"; done
echo 'echo "$SITE $SITE_DB" >> "$SITES/ran"' > "$SITES/shop/deploy-site.sh"
echo 'echo broken; exit 1' > "$SITES/docs/deploy-site.sh"
export SITES
HA_SITES="docs=$SITES/docs shop=$SITES/shop"
alert() { echo "MAIL $1 ${2%%$'\n'*}" >&3; }
exec 3>&1 >/dev/null
sites_follow_database; cat "$SITES/ran" >&3
''', HA_APP_NETWORK="app-net")
        self.assertEqual(found, ["MAIL site-database docs", "shop pg-replica:5432@app-net"], errors)

    def test_only_the_address_records_of_a_hosttech_zone_change(self):
        records = [
            {"id": 1, "type": "A", "name": None, "ipv4": "192.0.2.1", "ttl": 600},
            {"id": 2, "type": "A", "name": "www", "ipv4": "192.0.2.1", "ttl": 600},
            {"id": 3, "type": "A", "name": "mail", "ipv4": "192.0.2.1", "ttl": 600},
            {"id": 4, "type": "CNAME", "name": "www", "cname": "example.com", "ttl": 600},
            {"id": 5, "type": "MX", "ownername": "", "name": "mail.example.com", "ttl": 600},
        ]
        writes = []

        class Zone(http.server.BaseHTTPRequestHandler):
            def answer(self):
                body = json.dumps({"data": records}).encode()
                self.send_response(200)
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                self.answer()

            def do_PUT(self):
                sent = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                writes.append((self.path.rsplit("/", 1)[1], sent["name"], sent["ipv4"]))
                self.answer()

            def log_message(self, *args):
                pass

        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Zone)
        self.addCleanup(server.server_close)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        self.addCleanup(server.shutdown)
        script = (BASE / "ha-failover.sh").read_text().split('case "${1:-status}" in')[0]
        with tempfile.TemporaryDirectory() as tmp:
            env = {**os.environ, "HA_NODE": "s2", "HA_PEER_WG": "192.0.2.5",
                   "HA_PEER_PUBLIC": "192.0.2.1", "HA_SELF_PUBLIC": "192.0.2.2",
                   "HA_STATE_DIR": tmp, "HA_NODE_ENV": "/dev/null", "HOSTTECH_DNS_KEY": "test",
                   "HA_HOSTTECH_API": f"http://127.0.0.1:{server.server_port}"}
            result = subprocess.run(["bash", "-c", script + "hosttech_point 7 192.0.2.2"],
                                    capture_output=True, text=True, env=env, timeout=10)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(writes, [("1", "", "192.0.2.2"), ("2", "www", "192.0.2.2")])


class CutTests(unittest.TestCase):
    def setUp(self):
        env = dict(line.split("=", 1) for line in
                   (BASE.parent / "ha.local.env.example").read_text().splitlines()
                   if line.startswith(("HA_", "EDGE_")))
        self.enterContext(patch.dict(os.environ, env))

    def test_preflight_checks_helper_database_and_live_counter(self):
        cut = load(BASE / "fixtures" / "q104-cut.py")
        for node, role, recovery in [("s1", "primary", "f"), ("s2", "standby", "t")]:
            state = f"node={node} role={role} pg={role} ts=123"
            for reply, db, counter, ok in [
                (state, recovery, 2, True), (state.replace("pg=" + role, "pg=down"), recovery, 0, False),
                (state.replace("role=" + role, "role=fenced"), recovery, 0, False),
                (state.replace(node, "other"), recovery, 0, False), ("", recovery, 0, False),
                (state, "t" if recovery == "f" else "f", 0, False),
                (state, recovery, None, False), (state, recovery, -1, False),
            ]:
                with self.subTest(node=node, reply=reply, db=db, counter=counter), \
                     patch.object(cut, "ssh", return_value=reply) as helper, \
                     patch.object(cut, "sql", return_value=db), \
                     patch.object(cut, "upstream_counts", return_value={cut.APP[node]: counter}):
                    if ok:
                        self.assertIn(cut.APP[node], cut.preflight(node))
                    else:
                        with self.assertRaises(RuntimeError):
                            cut.preflight(node)
                    helper.assert_called_once_with(node, "SSH_ORIGINAL_COMMAND=state /usr/local/sbin/ha-peer-cmd")

    def test_s1_requires_idle_shared_port_and_checks_lingering_sidecar(self):
        cut = load(BASE / "fixtures" / "q104-cut.py")
        for shared, sidecar, expected in [
            (0, None, True), (None, 0, False), (1, None, False),
            (0, 1, False), (0, 0, True),
        ]:
            rows = [{"address": f"next-vibe-app:{port}", "num_requests": count}
                    for port, count in [(3000, shared), (4000, sidecar)] if count is not None]
            with self.subTest(shared=shared, sidecar=sidecar), patch.object(cut, "ssh", return_value=json.dumps(rows)):
                self.assertEqual(cut.idle("s1"), expected)

    def test_drain_needs_both_fresh_idle_roles_and_closed_sockets(self):
        cut = load(BASE / "fixtures" / "q104-cut.py")
        now = datetime.datetime.now(datetime.timezone.utc)
        counts = {"loops": 0, "tasks": 0, "runs": 0}
        reports = [{"role": "next", "counts": {**counts, "http": 0}, "at": now.isoformat()},
                   {"role": "server", "counts": {**counts, "wsClients": 0, "wsConnectors": 0}, "at": now.isoformat(), "wsClosed": True}]
        def idle():
            return cut.drain_idle("\n".join(json.dumps(s) for s in reports), now)
        self.assertTrue(idle())
        reports[0]["counts"]["http"] = 1
        self.assertFalse(idle())
        reports[0]["counts"]["http"] = 0
        reports[1]["wsClosed"] = False
        self.assertFalse(idle())
        reports[1]["wsClosed"] = True
        reports[1]["at"] = (now - datetime.timedelta(seconds=10)).isoformat()
        self.assertFalse(idle())

    def simulate(self, failure):
        cut = load(BASE / "fixtures" / "q104-cut.py")
        calls = []
        def ssh(node, command):
            calls.append((node, command))
            if "fence-local" in command and failure == "fence":
                raise RuntimeError("fixture fence failure")
            if command == "SSH_ORIGINAL_COMMAND=state /usr/local/sbin/ha-peer-cmd":
                role = "primary" if node == "s1" else "standby"
                return f"node={node} role={role} pg={role} ts=123"
            if "/reverse_proxy/upstreams" in command:
                return json.dumps([{"address": cut.APP[node], "num_requests": 0}])
            return ""
        def sql(node, query):
            if "prepared" in query:
                return "1" if failure == "busy" else "0"
            if "flush_lsn" in query:
                return "F/123"
            if "replay_lsn" in query:
                return "t"
            if "from users" in query:
                return "1|1|2|0|4" if node == "s2" and failure == "counts" else "1|1|2|0|3"
            return "f" if node == "s1" else "t"
        with patch.object(cut, "ssh", ssh), patch.object(cut, "sql", sql), patch.object(cut, "idle", return_value=True), \
             patch.object(cut, "verified_warm", return_value=True), patch.object(cut, "event"):
            if failure:
                with self.assertRaises(RuntimeError):
                    cut.cut()
            else:
                cut.cut()
        return [command for node, command in calls]

    def test_cut_and_abort_boundaries(self):
        ok = self.simulate("")
        fence = next(i for i, command in enumerate(ok) if "fence-local" in command)
        promote = next(i for i, command in enumerate(ok) if "promote --planned" in command)
        releases = [i for i, command in enumerate(ok) if "mv -T switchover.pause" in command]
        self.assertTrue(fence < promote < min(releases))
        self.assertEqual(len(releases), 2)
        before = self.simulate("busy")
        self.assertFalse(any("fence-local" in c or "promote --planned" in c for c in before))
        self.assertEqual(sum("mv -T switchover.pause" in c for c in before), 2)
        mismatch = self.simulate("counts")
        self.assertFalse(any("fence-local" in c or "promote --planned" in c for c in mismatch))
        self.assertEqual(sum("mv -T switchover.pause" in c for c in mismatch), 2)
        after = self.simulate("fence")
        self.assertFalse(any("mv -T switchover.pause" in c or "promote --planned" in c for c in after))


class PublicDocumentTests(unittest.TestCase):
    def test_release_scope(self):
        legal = load(BASE.parent / "edge-lb/export-public-legal.py")
        for slug, ids in legal.SECTIONS.items():
            sections = "".join(f'<section id="{name}" onclick="secret_handler"><h2>{name}</h2><p>Released text.</p></section>' for name in ids)
            source = f'<html><nav>private_name</nav><div class="min-h-screen"><h1>Title</h1><div><p>2026</p></div><div class="text-pretty">Binding introduction.</div>{sections}<script>private_credential</script></div></html>'
            document = legal.export(source.encode(), slug)
            self.assertIn("Binding introduction.", document)
            self.assertIn(ids[-1], document)
            self.assertNotIn("private_", document)
            self.assertNotIn("secret_handler", document)
            with self.assertRaises(ValueError):
                legal.export(source.replace(f'id="{ids[0]}"', 'id="changed"').encode(), slug)


if __name__ == "__main__":
    unittest.main()
