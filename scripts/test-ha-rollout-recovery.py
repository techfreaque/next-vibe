"""Reproduce the two-node rollout cut with real locks and isolated host state."""

import os
from pathlib import Path
import shlex
import subprocess
import tempfile
import time
import unittest

SCRIPTS = Path(__file__).resolve().parent
REPO = SCRIPTS.parent
LOCK = ["bash", SCRIPTS / "ha-rollout-lock.sh"]
DRAIN = ["bash", SCRIPTS / "ha-node-drain.sh"]
TOKEN = "fixture-rollout"


def executable(path, script):
    path.write_text(script)
    path.chmod(0o700)


def run(args, cwd, env):
    return subprocess.run(args, cwd=cwd, env=env, capture_output=True, text=True, timeout=10)


class FixtureNode:
    def __init__(self, shared, name, peer):
        self.root = shared / name
        self.name = name
        self.peer = peer
        self.drains = self.root / "drains"
        self.zones = self.root / "zones"
        self.app = self.root / "app"
        self.run_dir = self.root / "run"
        self.ready = self.root / "ready"
        self.request = self.app / ".tmp/drain/request"
        self.ws_close = self.app / ".tmp/drain/ws-close"
        self.holder = None
        mock_scripts = self.root / "scripts"
        for directory in (self.drains, self.zones, self.request.parent, mock_scripts):
            directory.mkdir(parents=True)
        self.ready.touch()
        (mock_scripts / "ha-edge-canary.sh").write_text("exit 0\n")
        (mock_scripts / "ha-stage-next-assets.py").write_text("pass\n")
        self.env = {
            **os.environ,
            "PATH": f"{shared / 'bin'}:{os.environ['PATH']}",
            "HA_NODE_ENV": "/dev/null",
            "HA_NODE": name,
            "HA_PEER": peer,
            "HA_SELF_PUBLIC": f"192.0.2.{name[-1]}",
            "HA_PEER_PUBLIC": f"192.0.2.{peer[-1]}",
            "HA_APP_CONTAINER": f"fixture-{name}",
            "HA_CADDY_DRAIN_DIR": str(self.drains),
            "HA_ZONE_DIR": str(self.zones),
            "HA_PROBE_COOKIE_FILE": str(self.root / "missing-cookie"),
            "HA_ROLLOUT_LOCK_DIR": str(self.run_dir),
            "HA_AI_DRAIN_SUPPORTED": "1",
            "HA_DRAIN_STABLE": "0",
            "HA_DRAIN_WS_GRACE": "1",
            "HA_PREFLIGHT_STEADY": "1",
            "HA_SWAP_QUIET_BEFORE": "0",
            "HA_SWAP_QUIET_AFTER": "0",
            "HA_SWAP_PULSE_BEFORE": "0",
            "HA_SWAP_PULSE_AFTER": "0",
            "FIXTURE_APP": str(self.app),
        }

    def lock(self):
        self.holder = subprocess.Popen(
            [*LOCK, "hold", TOKEN, "fixture", "fixture", "now", "new"],
            cwd=self.root, env=self.env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True,
        )
        assert self.holder.stdout.readline() == "locked\n"

    def close(self, reboot=False):
        if self.holder is None:
            return
        if reboot:
            self.holder.kill()
        self.holder.communicate(timeout=10)
        self.holder = None
        if reboot:
            self.ready.unlink()
            self.run_dir.rename(self.root / "before-reboot")

    def step(self, *args, expected=0):
        result = run([*LOCK, "run", TOKEN, shlex.join([*map(str, DRAIN), *args])], self.root, self.env)
        assert result.returncode == expected, (self.name, args, result.stdout, result.stderr)

    def abandoned_wait(self):
        return subprocess.Popen(
            [*LOCK, "run", TOKEN, 'touch waiting; while test -e "$HA_ROLLOUT_STEP"; do /bin/sleep 0.02; done; touch stopped'],
            cwd=self.root, env=self.env,
        )

    def recover(self):
        result = run([*LOCK, "recover", *DRAIN, "rollout-recover"], self.root, self.env)
        assert result.returncode == 0, (self.name, result.stdout, result.stderr)
        return result.stdout


class RecoveryTest(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        shared = Path(work.name)
        binary_dir = shared / "bin"
        binary_dir.mkdir()
        executable(binary_dir / "curl", """#!/bin/bash
set -eu
target="$HA_NODE"
headers=0
url="${!#}"
for arg in "$@"; do
  case "$arg" in
    *:443:"$HA_PEER_PUBLIC") target="$HA_PEER" ;;
    -D) headers=1 ;;
  esac
done
[[ -f "../$target/ready" ]] || exit 7
if [[ "$headers" = 1 ]]; then
  printf 'HTTP/2 200\r\n'
  [[ "$url" != */robots.txt ]] || printf 'X-HA-Upstream: fixture-%s:3000\r\n' "$target"
else
  printf 'ready\n200'
fi
""")
        executable(binary_dir / "docker", """#!/usr/bin/env python3
import datetime
import json
import os
from pathlib import Path
import subprocess
import sys

app = os.environ["FIXTURE_APP"]
if sys.argv[1] == "inspect":
    if sys.argv[2] == "-f":
        print("running")
elif sys.argv[1] == "exec":
    command = sys.argv[5]
    if "status-next.json" in command:
        counts = {"loops": 0, "runs": 0, "tasks": 0, "http": 0, "wsClients": 0}
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()
        for role in ("next", "server"):
            print(json.dumps({"role": role, "at": now, "counts": counts,
                              "wsClosed": Path(app, ".tmp/drain/ws-close").exists()}))
    elif not command.startswith("test -f /app/src/"):
        sys.exit(subprocess.call(["sh", "-c", command.replace("/app/", app + "/")]))
else:
    sys.exit(1)
""")
        executable(binary_dir / "systemd-run", """#!/bin/bash
while [[ "$1" != python3 ]]; do shift; done
exec "$@"
""")
        executable(binary_dir / "sleep", "#!/bin/bash\nexit 0\n")
        self.shared = shared

    def exercise(self, name, phase):
        peer_name = "s2" if name == "s1" else "s1"
        node = FixtureNode(self.shared, name, peer_name)
        peer = FixtureNode(self.shared, peer_name, name)
        node.lock()
        peer.lock()
        try:
            node.step("preflight", name)
            peer.step("preflight", name)
            node.step("stage-assets", "candidate")
            peer.step("stage-assets", "candidate")
            if phase != "preflight":
                node.step("soft-drain")
            if phase not in ("preflight", "soft-drain"):
                peer.step("edge-on", name)
            if phase not in ("preflight", "soft-drain", "peer-dns"):
                node.step("edge-on", name)
            if phase in ("websocket-sweep", "recreate", "new-app-ready", "swap-first", "swap-second", "edge-off-first"):
                node.step("app-wait")
                self.assertTrue(node.ws_close.exists())
            if phase in ("recreate", "new-app-ready", "swap-first", "swap-second", "edge-off-first"):
                node.request.unlink()
                node.ws_close.unlink()
            if phase == "recreate":
                node.ready.unlink()
            if phase in ("new-app-ready", "swap-first", "swap-second", "edge-off-first"):
                node.step("stage-running-assets")
            if phase in ("swap-first", "swap-second"):
                node.step("soft-swap", name, peer_name)
                if phase == "swap-second":
                    peer.step("soft-swap", name, peer_name)
            if phase == "edge-off-first":
                node.step("edge-off", name)

            old_drains = set(node.drains.iterdir())
            peer.close(reboot=True)
            peer.step("local-probe", expected=75)
            self.assertEqual(node.recover(), "")
            self.assertEqual(set(node.drains.iterdir()), old_drains)
            (node.drains / f"shed.{name}").touch()
            # The coordinator unwinds the surviving SSH session after the refusal.
            node.close()
            node.recover()
            if phase == "recreate":
                self.assertTrue((node.drains / name).exists())
                node.ready.touch()
                node.recover()
            self.assertEqual(set(node.drains.iterdir()), {node.drains / f"shed.{name}"})
            self.assertEqual(list(node.zones.glob("drain.*")), [])
            self.assertFalse(node.request.exists())
            self.assertFalse(node.ws_close.exists())
            # A node that was unreachable reconciles its own persistent flags at boot.
            peer.ready.touch()
            peer.recover()
            self.assertEqual(list(peer.zones.glob("drain.*")), [])
            self.assertEqual(list(peer.drains.iterdir()), [])
        finally:
            node.close()
            peer.close()

    def test_each_cut_in_both_orders(self):
        for node in ("s1", "s2"):
            for phase in ("preflight", "soft-drain", "peer-dns", "edge-on", "websocket-sweep", "recreate",
                          "new-app-ready", "swap-first", "swap-second", "edge-off-first"):
                with self.subTest(drain=node, cut=phase):
                    work = self.shared / f"{node}-{phase}"
                    work.mkdir()
                    (work / "bin").symlink_to(self.shared / "bin", target_is_directory=True)
                    original = self.shared
                    try:
                        self.shared = work
                        self.exercise(node, phase)
                    finally:
                        self.shared = original

    def test_keeps_manual_drain_and_allows_abandoned_wait_to_finish(self):
        node = FixtureNode(self.shared, "s1", "s2")
        node.lock()
        manual = node.zones / "drain.s2"
        manual.touch()
        incomplete = node.drains / "s1.rollout-pending"
        incomplete.touch()
        node.step("edge-on", node.peer)
        node.request.write_text("manual request\n")
        worker = node.abandoned_wait()
        try:
            for _ in range(100):
                if (node.root / "waiting").exists():
                    break
                time.sleep(0.01)
            self.assertTrue((node.root / "waiting").exists())
            node.close()
            node.recover()
            self.assertEqual(worker.wait(timeout=10), 0)
            self.assertTrue((node.root / "stopped").exists())
            node.recover()
            self.assertEqual(manual.read_text(), "")
            self.assertEqual(node.request.read_text(), "manual request\n")
            self.assertFalse(incomplete.exists())
        finally:
            node.close()
            if worker.poll() is None:
                worker.kill()
                worker.wait(timeout=10)

    def test_installs_and_removes_recovery_unit_from_staging_root(self):
        stage = self.shared / "stage"
        env_dir = stage / "etc/ha-failover"
        env_dir.mkdir(parents=True)
        (env_dir / "ha.env").write_text("HA_NODE=s2\nHA_LIB_DIR=/usr/local/lib/fixture\n")
        command = ["bash", REPO / "ha/install.sh"]
        env = {**os.environ, "STAGE_ROOT": str(stage)}
        for action in ("install", "check"):
            result = run([*command, action, "rollout-recovery"], REPO, env)
            self.assertEqual(result.returncode, 0, result.stderr)
        service = stage / "etc/systemd/system/ha-rollout-recover.service"
        self.assertIn("/usr/local/lib/fixture/ha-rollout-lock.sh", service.read_text())
        result = run([*command, "uninstall", "rollout-recovery"], REPO, env)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertFalse(service.exists())


if __name__ == "__main__":
    unittest.main()
