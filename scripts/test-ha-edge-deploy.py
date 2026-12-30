"""Run the production release drivers with fixture Docker, HTTP and edge state."""
import gzip
import os
from pathlib import Path
import subprocess
import tempfile

SCRIPTS = Path(__file__).resolve().parent


def write(path, script):
    path.write_text("#!/bin/bash\nset -eu\n" + script)
    path.chmod(0o700)


def verify(driver, outcome):
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "scripts").mkdir()
        (root / "bin").mkdir()
        running = "candidate" if outcome == "same" else "prior"
        (root / "running").write_text(running)
        (root / "tag").write_text("prior" if outcome in ("sole-origin", "independent-lost-peer", "stopped-old-tag") else "candidate")
        (root / "rollback").write_text("older")
        write(root / "bin/docker", """
case "$*" in
  *'{{.State.Running}}'*) echo true ;;
  *'{{.Image}}'*) cat running ;;
  *'{{.State.Status}}'*) if [[ "$OUTCOME" == stopped-* && $(cat running) == prior ]]; then echo exited; else echo running; fi ;;
  *'{{.Id}}'*' fixture/app:candidate') printf candidate ;;
  'inspect '*"{{.Id}}"*) printf 'container-%s' "$(cat running)" ;;
  *'{{.Id}}'*) cat tag ;;
  'tag '*-rollback|'tag '*:rollback) printf '%s' "$2" > rollback ;;
  'tag prior '*) printf prior > tag ;;
  'tag fixture/app:candidate '*) printf candidate > tag ;;
  'compose '*'config --format json') printf '{"services":{"app":{"image":"fixture/app:%s"}}}\n' "$TAG" ;;
  'compose '*'up -d --no-deps --force-recreate app') cp tag running; cat running >> rolls; echo >> rolls ;;
  'compose '*'run --rm --no-deps'*'scripts/check-deploy-migrations.ts'*)
    echo "$*" >> migration-checks
    if [[ "$OUTCOME" == migration-order ]]; then exit 1; fi ;;
  'compose '*'run --rm --no-deps'*'vibe-runtime.ts migrate')
    echo migrate >> migration-runs ;;
  'inspect '*|'image inspect '*|'logs '*|'compose '*'pull app'|'compose '*' pg_isready '*|\
  'compose '*'run --rm --no-deps'*|'compose '*'logs --tail=60 app') : ;;
  *) echo "unexpected fixture Docker call" >&2; exit 5 ;;
esac
""")
        write(root / "bin/curl", "echo 200\n")
        write(root / "scripts/ha-edge-canary.sh", """
[ "$*" = --wait ] || exit 5
live=$(cat running)
echo "$live" >> canaries
case "$OUTCOME:$live" in
  baseline:prior|reject:candidate|independent-reject:candidate|stopped-*:prior|stopped-reject:candidate|stopped-s2-reject:candidate) exit 1 ;;
esac
""")
        write(root / "scripts/ha-node-drain.sh", '''
echo "$1" >> drain-calls
case "$OUTCOME:$1" in
  stage-failed:stage-assets|sole-origin:require-serving-peer|independent*:edge-drained) exit 1 ;;
  independent-lost-peer:require-serving-peer) [ "$(grep -c require-serving-peer drain-calls)" = 1 ] ;;
  coordinated-lost-peer:require-serving-peer) exit 1 ;;
  coordinated-lost-peer-after-recreate:stage-running-assets) exit 1 ;;
  coordinated-lost-peer-after-recreate:require-serving-peer) [ "$(cat running)" = prior ] ;;
  *:archive-app) mkdir -p "$LOG_ARCHIVE_DIR" ;;
esac
''')
        env = {
            **os.environ, "PATH": str(root / "bin") + ":" + os.environ["PATH"],
            "NO_GIT_RESET": "1", "HA_DRAIN_WAIT": "1" if outcome.startswith("stopped-") else "0",
            "HA_NO_ROLLBACK": "0",
            "HA_EDGE_CANARY_REQUIRED": "1", "DOCKER_IMAGE_NAME": "fixture/app",
            "TAG": "latest" if driver == "install-docker.sh" or outcome == "shared-tag" else "fixture-edge",
            "HA_IMAGE_TAG": "latest" if outcome == "shared-tag" else "fixture-edge",
            "HA_NEW_IMAGE_REF": "fixture/app:candidate",
            "LOG_ARCHIVE_DIR": str(root / "logs"), "OUTCOME": outcome,
        }
        if outcome == "sole-origin" or outcome.startswith("independent"):
            env["HA_NODE"] = "s2"
        if outcome.startswith("coordinated-"):
            env.update(HA_NODE="s1" if driver == "install-docker.sh" else "s2",
                       HA_DRAIN_WAIT="1", HA_ROLLOUT_TOKEN="fixture-rollout")
        if outcome.startswith("stopped-s2-"):
            env.update(HA_NODE="s2", HA_DRAIN_WAIT="0")
        proc = subprocess.run(["bash", SCRIPTS / driver], cwd=root, env=env, timeout=10,
                              stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        rolls = (root / "rolls").read_text().splitlines() if (root / "rolls").exists() else []
        healthy = outcome in ("success", "same", "stopped-success", "independent", "stopped-s2-success")
        expected = {"baseline": [], "shared-tag": [], "stage-failed": [], "success": ["candidate"], "reject": ["candidate", "prior"],
                    "same": ["candidate"], "stopped-success": ["candidate"], "stopped-reject": ["candidate"],
                    "stopped-old-tag": [], "sole-origin": [], "independent-lost-peer": [], "independent": ["candidate"],
                    "independent-reject": ["candidate", "prior"], "stopped-s2-success": ["candidate"],
                    "stopped-s2-reject": ["candidate"], "migration-order": [],
                    "coordinated-lost-peer": [], "coordinated-lost-peer-after-recreate": ["candidate"]}[outcome]
        assert rolls == expected and (proc.returncode == 0) == healthy, (driver, outcome, proc.stdout)
        if outcome == "migration-order":
            args = (root / "migration-checks").read_text()
            assert ("--allow-pending" in args) == (driver == "install-docker.sh")
            assert not (root / "migration-runs").exists()
            assert (root / "running").read_text() == "prior"
            assert "migration check failed" in proc.stdout
            return
        if outcome == "sole-origin":
            assert (root / "drain-calls").read_text().splitlines() == ["require-serving-peer"]
            assert (root / "rollback").read_text() == "older"
            return
        if outcome.startswith("coordinated-"):
            actions = ["app-wait"]
            if driver == "deploy-ha-node.sh":
                actions.append("archive-app")
            actions.append("require-serving-peer")
            if outcome == "coordinated-lost-peer-after-recreate":
                actions.append("stage-running-assets")
                if driver == "deploy-ha-node.sh":
                    actions.append("archive-app")
                actions.extend(["local-probe", "require-serving-peer"])
                assert "keeping the ready app running because the peer cannot take traffic" in proc.stdout
            assert (root / "drain-calls").read_text().splitlines() == actions, proc.stdout
            assert (root / "running").read_text() == (rolls[-1] if rolls else "prior")
            return
        if outcome.startswith("independent"):
            actions = ["require-serving-peer", "stage-assets", "edge-drained", "replacement-drain", "archive-app", "require-serving-peer"]
            if outcome == "independent-lost-peer":
                actions.extend(["edge-off", "app-undrain"])
                assert (root / "tag").read_text() == "prior"
                assert (root / "rollback").read_text() == "older"
            else:
                if not healthy:
                    actions.append("archive-app")
                actions.append("stage-running-assets" if healthy else "edge-off")
            assert (root / "drain-calls").read_text().splitlines() == actions, proc.stdout
            assert (root / "running").read_text() == ("candidate" if healthy else "prior")
            return
        if outcome == "stopped-old-tag":
            assert "requires the transferred candidate image" in proc.stdout
            return
        if outcome.startswith("stopped-s2-"):
            assert (root / "canaries").read_text().splitlines() == ["candidate"]
            actions = ["stage-assets", "archive-app"]
            if healthy:
                actions.append("stage-running-assets")
            assert (root / "drain-calls").read_text().splitlines() == actions, proc.stdout
            return
        if outcome.startswith("stopped-"):
            assert (root / "canaries").read_text().splitlines() == ["candidate"]
            assert (root / "drain-calls").read_text().splitlines() == (["app-wait", "stage-running-assets"] if healthy else ["app-wait"])
            return
        assert (root / "canaries").read_text().splitlines() == [running, *expected]
        if outcome in ("success", "stage-failed"):
            stages = ["stage-assets", "stage-running-assets"] if healthy else ["stage-assets"]
            if healthy and driver == "deploy-ha-node.sh":
                stages.insert(1, "archive-app")
            assert (root / "drain-calls").read_text().splitlines() == stages
        assert (root / "running").read_text() == ("candidate" if healthy else "prior")
        assert (root / "rollback").read_text() == ("older" if outcome in ("baseline", "same", "shared-tag", "stage-failed") else "prior")
        receipt = root / "logs" / ".app-replacement"
        assert (receipt.read_text().split() if receipt.exists() else []) == (
            ["container-prior", "container-candidate"] if outcome == "success" else []
        )


def verify_canary():
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        conf = root / "ha.env"
        conf.write_text("HA_NODE=s2\nHA_SELF_PUBLIC=192.0.2.10\n")
        script = (SCRIPTS / "ha-edge-canary.sh").read_text().replace("/etc/ha-failover/ha.env", str(conf))
        write(root / "docker", "echo 123\n")
        write(root / "nsenter", 'shift 3; exec "$@"\n')
        write(root / "curl", """
case "$*" in
  *'/config/apps/http/servers/'*)
    echo '{"site":{"listen":[":443"]},"origin":{"listen":["127.0.0.1:19381"],"path":["/_ha/admit"]}}'; exit ;;
esac
up=next-vibe-app-ha:3000
body=$'User-agent: *\\n'
status=200
reason=v1-ready
instance=$up
case "$*" in
  *'/_ha/ready'*) body=$'ready\\n' ;;
esac
case "$SCENARIO:$*" in
  peer:*'19381/robots.txt'*) up=next-vibe-app:3000 ;;
  rejected:*'19381/robots.txt'*) exit 22 ;;
  redirect:*'3000/_ha/ready'*) status=307 ;;
  legacy:*'3099/_ha/ready'*) reason="" ;;
  warm:*'19381/robots.txt'*) instance=next-vibe-ha-warm:3000 ;;
  no-instance:*'19381/robots.txt'*) instance= ;;
esac
printf 'HTTP/1.1 %s\\r\\nX-HA-Upstream: %s\\r\\n' "$status" "$up"
if [[ -n $instance ]]; then
  printf 'X-HA-App-Instance: %s\\r\\n' "$instance"
fi
printf 'X-HA-Readiness: %s\\r\\n\\r\\n%s\\n%s' "$reason" "$body" "$status"
""")
        for scenario in ("healthy", "peer", "rejected", "redirect", "legacy", "warm", "no-instance"):
            env = {**os.environ, "PATH": str(root) + ":" + os.environ["PATH"], "SCENARIO": scenario}
            p = subprocess.run(["bash", "-s"], input=script, env=env, capture_output=True, text=True, timeout=5)
            assert (p.returncode == 0) == (scenario == "healthy"), (scenario, p.stdout, p.stderr)


def verify_swap_steal_window():
    """The swap never makes a fresh node the only origin in a steal burst."""
    env = {**os.environ, "HA_NODE_ENV": "/nonexistent", "HA_NODE": "s1", "HA_PEER": "s2",
           "HA_SELF_PUBLIC": "192.0.2.1", "HA_PEER_PUBLIC": "192.0.2.2"}
    # 2026-12-18 r1218b swapped at 03:59:46 (second 3586 of the hour) and
    # r1218d at 06:14:01 (854), 62 s before the :15 burst. Steal bursts follow
    # :00 and every 5-minute boundary: the handoff waits for [:x0:40, :x3:45).
    for second, wait in ((3586, 54), (3420, 220), (3419, 0), (0, 40), (29, 11), (40, 0), (1800, 40),
                         (854, 86), (825, 115), (824, 0), (940, 0), (1124, 0), (1125, 115)):
        p = subprocess.run(["bash", str(SCRIPTS / "ha-node-drain.sh"), "steal-wait", str(second)],
                           env=env, capture_output=True, text=True, timeout=5)
        assert p.returncode == 0 and p.stdout.strip() == str(wait), (second, wait, p.stdout, p.stderr)


def verify_preflight_settles():
    """Traffic moves only onto an app that is steadily ready after the image load."""
    for scenario, probe_failures, canary_failures, settle_max, ok, probes, canaries in (
        # r1218j try 1: the probe passed once, the canary then hit a renderer
        # stall 4 s after the S2 image load and refused the deploy.
        ("steady", 0, 0, "120", True, 3, 1),
        ("stall-after-load", 2, 0, "120", True, 5, 1),
        ("canary-stall", 0, 1, "120", True, 6, 2),
        ("rollback-cold-start", 20, 0, "120", True, 23, 1),
        ("never-ready", 99, 0, "0", False, 1, 0),
    ):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "scripts").mkdir()
            (root / "bin").mkdir()
            for name in ("zones", "caddy-drain"):
                (root / name).mkdir()
            write(root / "bin/curl", f"""
n=$(( $(cat probes 2>/dev/null || echo 0) + 1 )); echo $n > probes
if [ $n -le {probe_failures} ]; then printf 'renderer-deadline\\n503'; exit 22; fi
printf 'ready\\n200'
""")
            write(root / "scripts/ha-edge-canary.sh", f"""
[ "${{1:-}}" = --rollout-config ] && exit 0
n=$(( $(cat canaries 2>/dev/null || echo 0) + 1 )); echo $n > canaries
[ $n -gt {canary_failures} ]
""")
            env = {
                **os.environ, "PATH": str(root / "bin") + ":" + os.environ["PATH"],
                "HA_NODE_ENV": "/nonexistent", "HA_NODE": "s2", "HA_PEER": "s1",
                "HA_SELF_PUBLIC": "192.0.2.2", "HA_PEER_PUBLIC": "192.0.2.1",
                "HA_ZONE_DIR": str(root / "zones"), "HA_CADDY_DRAIN_DIR": str(root / "caddy-drain"),
                "HA_PREFLIGHT_POLL": "0", "HA_PREFLIGHT_SETTLE_MAX": settle_max,
            }
            command = ["wait-ready"] if scenario == "rollback-cold-start" else ["preflight", "s1"]
            p = subprocess.run(["bash", str(SCRIPTS / "ha-node-drain.sh"), *command], cwd=root,
                               env=env, capture_output=True, text=True, timeout=10)
            count = lambda name: int((root / name).read_text()) if (root / name).exists() else 0
            assert (p.returncode == 0) == ok, (scenario, p.stdout, p.stderr)
            assert (count("probes"), count("canaries")) == (probes, canaries), (scenario, p.stdout)


def verify_required_peer():
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        write(root / "sleep", ":\n")
        write(root / "curl", '''
case "$*" in
  *' -D - '*'/_ha/ready')
    case "${SHED:-0}" in
      1) printf 'HTTP/2 200\\r\\nX-HA-Shed: host-cpu-steal\\r\\n' ;;
      unavailable) printf 'HTTP/2 503\\r\\n' ;;
      *) printf 'HTTP/2 200\\r\\n' ;;
    esac ;;
  *'/_ha/ready') printf 'ready\\n200' ;;
  *'/robots.txt') printf 'X-HA-Upstream: %s\\r\\n' "$UPSTREAM" ;;
  *) exit 5 ;;
esac
''')
        env = {
            **os.environ, "PATH": str(root) + ":" + os.environ["PATH"],
            "HA_NODE_ENV": "/nonexistent", "HA_NODE": "s2", "HA_PEER": "s1",
            "HA_SELF_PUBLIC": "192.0.2.2", "HA_PEER_PUBLIC": "192.0.2.1",
            "HA_APP_CONTAINER": "fixture-local", "HA_DRAIN_SKIP_PEER_CHECK": "1",
        }
        for upstream, shed, allowed in (
            ("fixture-peer:3000", "0", True), ("fixture-peer:3000", "1", False),
            ("fixture-peer:3000", "unavailable", False),
            ("fixture-local:3000", "0", False), ("", "0", False),
        ):
            proc = subprocess.run(
                ["bash", SCRIPTS / "ha-node-drain.sh", "require-serving-peer"],
                env={**env, "UPSTREAM": upstream, "SHED": shed}, cwd=root, capture_output=True, text=True, timeout=5,
            )
            assert (proc.returncode == 0) == allowed, proc.stdout
        proc = subprocess.run(
            ["bash", SCRIPTS / "ha-node-drain.sh", "replacement-drain"],
            env={**env, "UPSTREAM": "fixture-local:3000"}, cwd=root, capture_output=True, text=True, timeout=5,
        )
        assert proc.returncode != 0 and "keeping s2 running" in proc.stdout, proc.stdout

        # A coordinated rollback pauses for a shed peer, then still needs its own origin.
        write(root / "logger", ":\n")
        write(root / "sleep", 'if [ "$1" = 7 ]; then touch released; fi\n')
        curl = (root / "curl").read_text()
        (root / "curl").write_text(curl.replace('case "${SHED:-0}" in', '[ ! -f released ] || SHED=0\n    case "${SHED:-0}" in'))
        for upstream, allowed in (("fixture-peer:3000", True), ("fixture-local:3000", False)):
            (root / "released").unlink(missing_ok=True)
            proc = subprocess.run(
                ["bash", SCRIPTS / "ha-node-drain.sh", "require-serving-peer"],
                env={**env, "UPSTREAM": upstream, "SHED": "1", "HA_HANDOFF_WAIT": "1", "HA_SHED_SAMPLE_S": "7"},
                cwd=root, capture_output=True, text=True, timeout=5,
            )
            assert (root / "released").exists() and (proc.returncode == 0) == allowed, proc.stdout


def verify_stopped_drain():
    """A stopped rollout ends the waiting drain and leaves no drain behind."""
    for verb in ("soft-drain", "app-wait"):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            app = root / "app"
            step = root / "step.1"
            step.write_text("")
            write(root / "docker", """
case "$1" in
  inspect) echo running ;;
  exec) shift 2; [ "$1 $2" = "sh -c" ] && exec sh -c "${3//\\/app\\//$APP_ROOT/}" ;;
esac
""")
            write(root / "curl", """
case "$*" in
  *'/_ha/ready') printf 'ready\\n200' ;;
  *) printf 'X-HA-Upstream: fixture-peer:3000\\r\\n' ;;
esac
""")
            write(root / "logger", ":\n")
            # The first pause of the wait is where the stop arrives.
            write(root / "sleep", 'touch "$ROOT/waited"; cp "$ROOT/app/.tmp/drain/request" "$ROOT/seen"; rm -f "$HA_ROLLOUT_STEP"\n')
            env = {
                **os.environ, "PATH": str(root) + ":" + os.environ["PATH"], "ROOT": str(root), "APP_ROOT": str(app),
                "HA_NODE_ENV": "/nonexistent", "HA_NODE": "s2", "HA_PEER": "s1",
                "HA_SELF_PUBLIC": "192.0.2.2", "HA_PEER_PUBLIC": "192.0.2.1",
                "HA_APP_CONTAINER": "fixture-local", "HA_AI_DRAIN_SUPPORTED": "1", "HA_ROLLOUT_STEP": str(step),
                "HA_ZONE_DIR": str(root / "zones"), "HA_CADDY_DRAIN_DIR": str(root / "caddy-drain"),
            }
            p = subprocess.run(["bash", str(SCRIPTS / "ha-node-drain.sh"), verb], cwd=root, env=env,
                               capture_output=True, text=True, timeout=20)
            assert (root / "seen").read_text(), (verb, p.stdout, p.stderr)
            assert p.returncode != 0 and "the rollout was stopped" in p.stdout + p.stderr, (verb, p.stdout, p.stderr)
            assert not (app / ".tmp/drain/request").exists(), (verb, p.stdout)
            assert not list((root / "caddy-drain").glob("ai-drain.*")), verb


def verify_archive():
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        write(root / "docker", '''
case "$1" in
  inspect) echo container-state ;;
  logs) echo '2026-12-22T04:53:29Z stdout'; echo '2026-12-22T04:53:29Z stderr' >&2 ;;
  *) exit 5 ;;
esac
''')
        env = {
            **os.environ, "PATH": str(root) + ":" + os.environ["PATH"],
            "HA_NODE_ENV": "/nonexistent", "HA_NODE": "s2", "HA_PEER": "s1",
            "HA_SELF_PUBLIC": "192.0.2.2", "HA_PEER_PUBLIC": "192.0.2.1",
            "HA_APP_CONTAINER": "fixture-local", "LOG_ARCHIVE_DIR": str(root / "archive"),
        }
        proc = subprocess.run(
            ["bash", SCRIPTS / "ha-node-drain.sh", "archive-app"],
            env=env, cwd=root, capture_output=True, text=True, timeout=5,
        )
        assert proc.returncode == 0, proc.stderr
        [archive] = list((root / "archive").glob("app-*.log.gz"))
        with gzip.open(archive, "rt") as log:
            assert log.read().splitlines()[1:] == [
                "container-state", "2026-12-22T04:53:29Z stdout", "2026-12-22T04:53:29Z stderr",
            ]
        assert archive.stat().st_mode & 0o077 == 0

        # Pruned only when old AND outside the newest LOG_ARCHIVE_KEEP.
        now = archive.stat().st_mtime
        for name, days in (("recent", 6), ("kept", 20), ("expired", 30)):
            old = archive.with_name(f"app-{name}.log.gz")
            old.touch()
            os.utime(old, (now - days * 86400,) * 2)
        archive.rename(archive.with_name("app-first.log.gz"))
        proc = subprocess.run(
            ["bash", SCRIPTS / "ha-node-drain.sh", "archive-app"],
            env={**env, "LOG_ARCHIVE_KEEP": "4"}, cwd=root, capture_output=True, text=True, timeout=5,
        )
        assert proc.returncode == 0, proc.stderr
        names = {path.name for path in (root / "archive").glob("app-*.log.gz")}
        assert "app-recent.log.gz" in names and "app-kept.log.gz" in names, names
        assert "app-expired.log.gz" not in names, names
        # Archive names carry seconds: the next one must not collide.
        [second] = (root / "archive").glob("app-2*.log.gz")
        second.rename(second.with_name("app-second.log.gz"))
        proc = subprocess.run(
            ["bash", SCRIPTS / "ha-node-drain.sh", "archive-app"],
            env={**env, "LOG_ARCHIVE_KEEP": "1"}, cwd=root, capture_output=True, text=True, timeout=5,
        )
        assert proc.returncode == 0, proc.stderr
        names = {path.name for path in (root / "archive").glob("app-*.log.gz")}
        assert "app-recent.log.gz" in names and "app-kept.log.gz" not in names, names


def verify_manual_rollback(node, scenario):
    """Run the operator command from another cwd, with no exported HA settings."""
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "scripts").mkdir()
        tag = "latest" if node == "s1" else "standby"
        conf = root / "node.env"
        conf.write_text(f"""HA_NODE={node}
HA_APP_DIR={root}
HA_APP_CONTAINER=fixture-app
HA_COMPOSE_PROJECT=fixture-project
HA_CADDY_DRAIN_DIR={root}/drain
HA_S1_WG=192.0.2.1
HA_S2_WG=192.0.2.2
""")
        write(root / "docker", """
[[ "$HA_S1_WG/$HA_S2_WG" = 192.0.2.1/192.0.2.2 ]]
case "$*" in
  'compose '*config*) printf '{"services":{"app":{"image":"fixture/app:%s"}}}\n' "$TAG";;
  'inspect '*State.Status*) echo running ;;
  'inspect '*'{{.Id}}'*) if [ -f recreated ]; then echo container-previous; else echo container-current; fi ;;
  'inspect '*'{{.Image}}'*) echo current ;;
  'image inspect '*"{{.Id}}"*"$FALLBACK") echo previous ;;
  'image inspect '*Config.Env*) echo NODE_ENV=production ;;
  'tag previous '*) echo "$3" > retagged ;;
  'compose '*up*) echo "$*" > recreated ;;
  *) exit 5 ;;
esac
""")
        write(root / "scripts/ha-node-drain.sh", '''
echo "$*" >> drain-calls
case "$1:$SCENARIO" in
  require-serving-peer:missing-peer|replacement-drain:failed-drain|wait-ready:failed-canary) exit 1 ;;
  require-serving-peer:lost-peer) [ "$(grep -c require-serving-peer drain-calls)" = 1 ] ;;
  edge-drained:*) test -f "${HA_CADDY_DRAIN_DIR}/$HA_NODE" ;;
esac
''')
        if scenario == "existing-drain":
            (root / "drain").mkdir()
            (root / "drain" / node).touch()
        env = {
            "PATH": str(root) + ":" + os.environ["PATH"], "HA_NODE_ENV": str(conf), "TAG": tag,
            "FALLBACK": "fixture/app:rollback" if node == "s1" else "fixture/app:standby-rollback",
            "SCENARIO": scenario,
        }
        proc = subprocess.run(
            ["bash", SCRIPTS / "ha-node-drain.sh", "rollback"], env=env, cwd=SCRIPTS,
            capture_output=True, text=True, timeout=10,
        )
        calls = (root / "drain-calls").read_text().splitlines()
        assert (proc.returncode == 0) == (scenario in ("success", "existing-drain")), proc.stderr
        receipt = root / "logs/.app-replacement"
        assert (receipt.read_text().split() if receipt.exists() else []) == (
            ["container-current", "container-previous"] if proc.returncode == 0 else []
        )
        if scenario == "missing-peer":
            assert calls == ["require-serving-peer"]
            assert not (root / "retagged").exists()
            assert not (root / "recreated").exists()
            return
        assert calls[:4] == ["require-serving-peer", "stage-assets previous", "edge-drained", "replacement-drain"]
        if scenario == "failed-drain":
            assert len(calls) == 4
            assert not (root / "retagged").exists()
            assert not (root / "recreated").exists()
            return
        if scenario == "lost-peer":
            assert calls[4:] == ["archive-app", "require-serving-peer", f"edge-off {node}", "app-undrain"]
            assert not (root / "retagged").exists()
            assert not (root / "recreated").exists()
            return
        assert (root / "retagged").read_text().strip() == f"fixture/app:{tag}"
        compose = (root / "recreated").read_text()
        assert compose.endswith("--no-deps --force-recreate --pull never --no-build app\n"), compose
        assert ("-p fixture-project" in compose) == (node == "s2"), compose
        assert ("-f docker-compose.s2-ha.yml" in compose) == (node == "s2"), compose
        assert calls[4:6] == ["archive-app", "require-serving-peer"]
        assert calls[6] == "wait-ready"
        assert calls[7:] == {
            "success": [f"edge-off {node} --wait"],
            "existing-drain": ["stage-running-assets"],
            "failed-canary": [],
        }[scenario]


def verify_rollback_inspection(node, recorded):
    """`rollback --inspect` reads the pair state and leaves the host alone."""
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        tag = "latest" if node == "s1" else "standby"
        fallback = "fixture/app:rollback" if node == "s1" else "fixture/app:standby-rollback"
        (root / "drain").mkdir()
        (root / "drain" / node).touch()
        (root / "zones").mkdir()
        (root / "zones" / "drain.s2").touch()
        # Any other Docker call, including one naming another container, fails.
        write(root / "docker", """
case "$*" in
  'compose '*config*) printf '{"services":{"app":{"image":"fixture/app:%s"}}}\n' "$TAG";;
  'inspect '*State.Status*' fixture-app') echo running ;;
  'inspect '*'{{.Id}}'*' fixture-app') echo container-current ;;
  'inspect '*'{{.Image}}'*' fixture-app') echo sha256:bad ;;
  'inspect '*image.revision*' fixture-app') echo badrevision ;;
  'image inspect '*" $FALLBACK") [ "$RECORDED" = yes ] || exit 1; echo 'sha256:good goodrevision' ;;
  'exec fixture-pg psql '*"'hash', hash, 'createdAt'"*) echo '[{"hash": "h", "createdAt": 1700}]' ;;
  *) echo "unexpected docker $*" >&2; exit 5 ;;
esac
""")
        before = sorted(str(path) for path in root.rglob("*"))
        proc = subprocess.run(
            ["bash", "-c", (SCRIPTS / "ha-rollback-app.sh").read_text(), "rollback", "--inspect"],
            env={
                "PATH": str(root) + ":" + os.environ["PATH"], "HA_NODE_ENV": "/dev/null", "HA_NODE": node,
                "HA_APP_DIR": str(root), "HA_APP_CONTAINER": "fixture-app", "HA_LOCAL_PG": "fixture-pg",
                "HA_COMPOSE_PROJECT": "fixture-project", "HA_CADDY_DRAIN_DIR": str(root / "drain"),
                "HA_ZONE_DIR": str(root / "zones"), "TAG": tag, "FALLBACK": fallback, "RECORDED": recorded,
            }, cwd=root, capture_output=True, text=True, timeout=10,
        )
        assert proc.returncode == 0, proc.stderr
        assert proc.stdout.splitlines() == [
            "running\tsha256:bad\tbadrevision\trunning",
            "rollback\tsha256:good\tgoodrevision" if recorded == "yes" else "rollback\t-\t-",
            "drained\tyes", "zoneDrains\ts2", 'applied\t[{"hash": "h", "createdAt": 1700}]',
        ], proc.stdout
        assert sorted(str(path) for path in root.rglob("*")) == before


verify_preflight_settles()
verify_required_peer()
verify_archive()
verify_stopped_drain()
verify_swap_steal_window()
verify_canary()
for driver in ("install-docker.sh", "deploy-ha-node.sh"):
    for outcome in ("baseline", "success", "reject", "same", "stage-failed", "migration-order",
                    "coordinated-lost-peer", "coordinated-lost-peer-after-recreate"):
        verify(driver, outcome)
for outcome in ("shared-tag", "sole-origin", "independent", "independent-reject", "independent-lost-peer", "stopped-s2-success", "stopped-s2-reject"):
    verify("deploy-ha-node.sh", outcome)
verify("install-docker.sh", "stopped-success")
verify("install-docker.sh", "stopped-reject")
verify("install-docker.sh", "stopped-old-tag")
print("PASS release drivers: healthy roll, rollback, redeploy and rejection of unsafe starting states")

for node in ("s1", "s2"):
    for scenario in ("success", "existing-drain", "missing-peer", "failed-drain", "lost-peer", "failed-canary"):
        verify_manual_rollback(node, scenario)
    for recorded in ("yes", "no"):
        verify_rollback_inspection(node, recorded)
print("PASS HA rollback handoff, drain ownership and canary receipts on both nodes")


def verify_env_copies():
    """A node keeps one private copy of its previous .env, the last different one."""
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "ha/scripts").mkdir(parents=True)
        (root / "ha/scripts/merge-env.py").write_text(
            "import shutil, sys\nshutil.copy(sys.argv[1], sys.argv[3])\n")
        (root / ".ha-database-url").write_text("fixture")
        (root / ".env").write_text("A=first\n")
        (root / ".env").chmod(0o644)
        for stale in ("20260101000000", "20260102000000"):
            (root / f".env.bak.deploy-{stale}").write_text("A=stale\n")
        (root / ".env.bak-by-hand").write_text("A=hand\n")
        script = (SCRIPTS / "deploy-ha-node.sh").read_text()
        block = script[script.index("if [ -f .env.from-s1 ]; then"):script.index("# 2. Validate and stage")]

        def deploy(content):
            (root / ".env.from-s1").write_text(content)
            subprocess.run(["bash", "-euo", "pipefail", "-c", "log() { :; }\n" + block],
                           cwd=root, check=True, timeout=10)
            return sorted(root.glob(".env.bak.deploy-*"))

        for repeat in range(2):  # the second run is the same deploy again
            copies = deploy("A=second\n")
            assert [c.read_text() for c in copies] == ["A=first\n"], (repeat, copies)
            assert copies[0].stat().st_mode & 0o777 == 0o600
            assert (root / ".env").read_text() == "A=second\n"
        assert (root / ".env.bak-by-hand").exists()


verify_env_copies()

failover = (SCRIPTS.parent / "ha/failover/ha-failover.sh").read_text()
with tempfile.TemporaryDirectory() as tmp:
    names = [".env.bak.failover-", ".ha-database-url.bak-", ".ha-overrides.bak-"]
    for name in names:
        for stamp in ("1", "2"):
            (Path(tmp) / f"{name}{stamp}").touch()
    (Path(tmp) / ".env").touch()
    cleanup = next(line for line in failover.splitlines() if ".env.bak.failover-*" in line)
    subprocess.run(["bash", "-euc", "ts=2\n" + cleanup], cwd=tmp, check=True, timeout=10)
    assert sorted(p.name for p in Path(tmp).iterdir()) == sorted([".env", *[f"{n}2" for n in names]])
