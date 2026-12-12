#!/usr/bin/env python3
"""Archive failure lines per UTC day and enqueue container and edge drift incidents."""
import datetime
import gzip
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import queue
import threading
import sqlite3
import subprocess
import sys
import time

spec = importlib.util.spec_from_file_location(
    "edge_report", Path(__file__).with_name("edge-503-report.py")
)
reporter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(reporter)
LEVEL = re.compile(r"\b(?:ERROR|WARN(?:ING)?|FATAL|PANIC)\b", re.I)
ANSI = re.compile(r"\x1b\[[0-9;]*m")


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
        raise RuntimeError("Docker inspect failed")
    state, identity, restarts = result.stdout.decode().strip().rsplit("|", 2)
    s = json.loads(state)
    return dict(
        status=s["Status"],
        id=identity,
        restarts=int(restarts),
        started=s["StartedAt"],
        oom=s["OOMKilled"],
        exit=s["ExitCode"],
    )


def changed(old, new):
    return new != old and (old is not None or new["status"] != "running")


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


def collect_logs(db, name, start, end):
    # console.warn/error use stderr and can have no severity word. Preserve
    # multiline stacks on that stream. Filter stdout for explicit severities.
    proc = subprocess.Popen(
        [
            "docker",
            "logs",
            "--timestamps",
            "--since",
            str(start),
            "--until",
            str(end),
            name,
        ],
        text=True,
        errors="replace",
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    pending = queue.Queue(maxsize=256)

    def read(stream, stderr):
        try:
            for line in stream:
                if stderr or LEVEL.search(ANSI.sub("", line)):
                    pending.put(line)
        finally:
            stream.close()
            pending.put(None)

    readers = [
        threading.Thread(target=read, args=(proc.stdout, False), daemon=True),
        threading.Thread(target=read, args=(proc.stderr, True), daemon=True),
    ]
    for reader in readers:
        reader.start()
    completed = 0
    while completed < len(readers):
        line = pending.get()
        if line is None:
            completed += 1
        elif re.match(r"^\d{4}-\d\d-\d\dT", line):
            db.execute(
                "INSERT INTO lines(day,source,line) VALUES (?,?,?)",
                (line[:10], name, line.rstrip()),
            )
    if proc.wait():
        raise RuntimeError("docker logs failed")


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


def monitor(env, cfg, db, private, start, end):
    def incident(message, data):
        reporter.store_reports(
            db,
            [
                {
                    "level": "error",
                    "message": message,
                    "metadata": [{"reportedBy": cfg["node"], **data}],
                }
            ],
        )

    for name in dict.fromkeys(
        [env["HA_APP_CONTAINER"], env["HA_LOCAL_PG"], cfg["caddy"]]
    ):
        new = snapshot(name)
        old = reporter.load_setting(db, "container:" + name, None)
        # Docker clears OOMKilled after a successful automatic restart.
        events = command(
            "docker",
            "events",
            "--since",
            str(start),
            "--until",
            str(end),
            "--filter",
            "type=container",
            "--filter",
            "container=" + name,
            "--filter",
            "event=oom",
            "--filter",
            "event=die",
            "--format",
            "{{json .}}",
        )
        failures = []
        for raw in events.splitlines():
            e = json.loads(raw)
            code = e.get("Actor", {}).get("Attributes", {}).get("exitCode")
            if e["Action"] == "oom" or code not in (None, "0"):
                failures.append((e["Action"], code))
        if changed(old, new) or failures:
            day = datetime.datetime.fromtimestamp(end, datetime.UTC).date().isoformat()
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
    try:
        problem = drift(env, cfg)
    except (
        OSError,
        ValueError,
        KeyError,
        StopIteration,
        subprocess.SubprocessError,
    ) as err:
        problem = "Edge configuration inspection failed: " + type(err).__name__
    if problem and reporter.load_setting(db, "config_drift", None) != problem:
        incident("HA edge configuration drift", {"detail": problem})
    reporter.save_setting(db, "config_drift", problem)
    if snapshot(env["HA_APP_CONTAINER"])["status"] != "missing":
        collect_logs(private, env["HA_APP_CONTAINER"], start, end)


def main():
    os.umask(0o077)
    env = reporter.load_env()
    cfg = reporter.settings(env)
    if sys.argv[1:] == ["--check-drift"]:
        problem = drift(env, cfg)
        print(problem or "Running configuration matches disk")
        return int(bool(problem))
    path = Path(cfg["state"]).with_suffix(".sqlite3")
    directory = Path(cfg["archive"])
    directory.mkdir(parents=True, exist_ok=True)
    path.parent.mkdir(parents=True, exist_ok=True)
    evidence = directory / "host-evidence.sqlite3"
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
    with sqlite3.connect(path, timeout=30) as db:
        reporter.spool(db)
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
        if not reporter.load_setting(db, "monitor_since", None):
            # Archive available historical stdout. Container events only establish a baseline on installation.
            if snapshot(env["HA_APP_CONTAINER"])["status"] != "missing":
                collect_logs(db, env["HA_APP_CONTAINER"], start, end - 60)
            start = end - 60
        monitor(env, cfg, db, db, start, end)
        reporter.save_setting(db, "monitor_since", end)
        cutoff = (
            datetime.datetime.now(datetime.UTC).date() - datetime.timedelta(days=30)
        ).isoformat()
        db.execute("DELETE FROM archive.lines WHERE day<?", (cutoff,))
    return 0


if __name__ == "__main__":
    sys.exit(main())
