"""Update an installed DNS watcher's script without recreating its container."""

import fcntl
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import time

WATCHER = "ha-edge-dns-health"
SERVICE = "ha-dns-health"
SCRIPT = "/ha-dns-health.sh"
READ_ERRORS = (subprocess.SubprocessError, OSError, ValueError, KeyError, IndexError, TypeError)


class WatcherError(Exception):
    pass


UPDATE_ERRORS = (WatcherError,) + READ_ERRORS


def require(condition, message):
    if not condition:
        raise WatcherError(message)


def run(*args, cwd=None, timeout=30):
    return subprocess.check_output(args, cwd=cwd, stderr=subprocess.DEVNULL, timeout=timeout)


def inspect(*args):
    return json.loads(run("docker", *args))[0]


def environment(entries):
    return dict(item.split("=", 1) for item in entries or [])


def readback(container, expected):
    live = inspect("inspect", "--type", "container", container["Id"])
    require(live["State"]["Running"], "watcher is down")
    require(environment(live["Config"]["Env"]) == expected, "watcher settings different")
    args = run("docker", "exec", live["Id"], "cat", "/proc/1/cmdline").split(b"\0")
    require(args[:2] == [b"sh", SCRIPT.encode()], "watcher script is not running")
    return run("docker", "exec", live["Id"], "sha256sum", SCRIPT).decode().split()[0]


def preflight():
    container = inspect("inspect", "--type", "container", WATCHER)
    config = container["Config"]
    labels = config["Labels"]
    prefix = "com.docker.compose."
    require(labels[prefix + "service"] == SERVICE, "Compose service different")
    workdir = Path(labels[prefix + "project.working_dir"])
    require(workdir.is_absolute(), "Compose working directory is invalid")
    compose = ["docker", "compose", "--project-directory", workdir]
    for path in filter(None, labels.get(prefix + "project.environment_file", "").split(",")):
        compose.extend(("--env-file", workdir / path))
    for path in labels[prefix + "project.config_files"].split(","):
        compose.extend(("-f", workdir / path))
    image = inspect("image", "inspect", container["Image"])
    expected = environment(image["Config"]["Env"])
    service = json.loads(run(*compose, "config", "--format", "json", cwd=workdir))["services"][SERVICE]
    expected.update(service["environment"])
    require(
        expected.get("SELF_IP") == os.environ["NODE_PUBLIC_IP"]
        and expected.get("SELF_NODE") == os.environ["EDGE_SELF_NODE"],
        "watcher identity different",
    )
    mounts = [mount for mount in container["Mounts"] if mount["Destination"] == SCRIPT]
    require(len(mounts) == 1, "watcher script mount missing or ambiguous")
    (mount,) = mounts
    path = Path(mount["Source"])
    require(
        mount["Type"] == "bind" and not mount["RW"] and path.is_file()
        and path == workdir / "health" / Path(SCRIPT).name,
        "watcher script mount different",
    )
    digest = readback(container, expected)
    require(hashlib.sha256(path.read_bytes()).hexdigest() == digest, "watcher script digest different")
    print("Watcher settings equal", flush=True)
    return container, expected, path, digest


def start_and_verify(container, expected, digest):
    run("docker", "start", container["Id"])
    deadline = time.monotonic() + 45
    while True:
        try:
            require(readback(container, expected) == digest, "watcher script digest different")
            return
        except UPDATE_ERRORS:
            if time.monotonic() >= deadline:
                raise
            time.sleep(1)


def write_script(target, content):
    target.seek(0)
    target.write(content)
    target.truncate()
    target.flush()
    os.fsync(target.fileno())


def install(container, expected, path, previous_digest, replacement):
    new_digest = hashlib.sha256(replacement).hexdigest()
    if new_digest == previous_digest:
        return new_digest

    with path.open("r+b") as target:
        fcntl.flock(target, fcntl.LOCK_EX | fcntl.LOCK_NB)
        previous = target.read()
        require(hashlib.sha256(previous).hexdigest() == previous_digest
                and readback(container, expected) == previous_digest,
                "watcher changed since preflight")
        # Stop the reader while replacing the contents of its single-file bind.
        run("docker", "stop", "--time", "5", container["Id"])
        try:
            write_script(target, replacement)
            start_and_verify(container, expected, new_digest)
        except UPDATE_ERRORS:
            try:
                run("docker", "stop", "--time", "5", container["Id"])
                write_script(target, previous)
                start_and_verify(container, expected, previous_digest)
            except UPDATE_ERRORS:
                raise WatcherError("watcher update and automatic restore failed") from None
            raise WatcherError("watcher update failed; previous script restored") from None
    return new_digest


def main():
    if len(sys.argv) not in (2, 3) or sys.argv[1] not in ("check", "install"):
        raise WatcherError("usage: dns-watcher <check|install> [script]")
    if sys.argv[1] == "install" and len(sys.argv) != 3:
        raise WatcherError("install requires a candidate script")
    replacement = None
    if len(sys.argv) == 3:
        replacement = Path(sys.argv[2]).read_bytes()
        subprocess.run(["sh", "-n"], input=replacement, check=True, stderr=subprocess.DEVNULL)
    container, expected, path, digest = preflight()
    if sys.argv[1] == "install":
        digest = install(container, expected, path, digest, replacement)
        print("Watcher settings equal after install")
    print("Watch script SHA-256", digest)


if __name__ == "__main__":
    try:
        main()
    except WatcherError as error:
        sys.exit(f"dns-watcher: {error}")
    except READ_ERRORS:
        sys.exit("dns-watcher: watcher check or installation failed")
