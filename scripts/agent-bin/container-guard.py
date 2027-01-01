#!/usr/bin/env python3
"""Refuse containers that can take over the computer a coding agent works on.

A container with its own systemd, or with the devices of the host, can end the
desktop session of the person who sits there.
"""

import json
from pathlib import Path
import re
import subprocess
import sys

from next_command import find_real, run_real

RUN_SWITCHES = {
    "detach", "disable-content-trust", "help", "init", "interactive", "no-healthcheck", "oom-kill-disable",
    "privileged", "publish-all", "quiet", "read-only", "rm", "sig-proxy", "tty", "use-api-socket",
}
SHORT_SWITCHES = "dhiPqt"
SHORT_NAMES = {"v": "volume"}
GLOBAL_VALUES = {"-c", "--context", "--config", "-H", "--host", "-l", "--log-level", "--tlscacert", "--tlscert", "--tlskey"}
COMPOSE_VALUES = {"-f", "--file", "-p", "--project-name", "--profile", "--env-file", "--project-directory", "--parallel", "--progress", "--ansi"}
HOST_PATHS = ("/dev", "/sys", "/run/systemd", "/run/dbus", "/run/udev")
HARMLESS = {"/dev/null", "/dev/zero", "/dev/random", "/dev/urandom", "/dev/shm"}
CAPABILITIES = {"ALL", "SYS_ADMIN", "SYS_TTY_CONFIG"}
SYSTEM_SERVICE = re.compile(r"""(?:^systemd|(?:^|[\s"';&])/(?:[\w.-]+/)*(?:s?bin/init|s?bin/systemd|lib/systemd/systemd))(?=$|[\s"';&])""")


def skip_options(args, with_value):
    """Index of the first word that is no option."""
    index = 0
    while index < len(args) and args[index].startswith("-"):
        index += 2 if args[index] in with_value else 1
    return index


def run_options(args):
    """The options of `docker run` as (name, value), then the image and its command."""
    options = []
    index = 0
    while index < len(args):
        arg = args[index]
        index += 1
        if arg == "--":
            break
        if not arg.startswith("-"):
            index -= 1
            break
        if arg.startswith("--"):
            name, equals, value = arg[2:].partition("=")
            if not equals:
                if name in RUN_SWITCHES:
                    value = "true"
                else:
                    value = args[index] if index < len(args) else ""
                    index += 1
            options.append((name, value))
            continue
        for position, letter in enumerate(arg[1:], start=2):
            if letter not in SHORT_SWITCHES:
                value = arg[position:].removeprefix("=")
                if not value and index < len(args):
                    value = args[index]
                    index += 1
                options.append((SHORT_NAMES.get(letter, letter), value))
                break
    return options, args[index:]


def host_path(source):
    if not source.startswith("/"):
        return None
    path = str(Path(source))
    real = str(Path(source).resolve())
    for candidate in {path, real}:
        candidate = re.sub(r"^/var/run(?=/|$)", "/run", candidate)
        if candidate in HARMLESS or candidate.startswith("/dev/shm/"):
            return None
        if candidate == "/" or any(candidate == top or candidate.startswith(top + "/") for top in HOST_PATHS):
            return f"the host path {path}"
    return None


def system_service(*starts):
    """Entrypoint and command are looked at apart: an entrypoint script usually starts the command."""
    return "its own system service" if any(SYSTEM_SERVICE.search(" ".join(start)) for start in starts) else None


def capability(name):
    return f"the capability {name}" if name.upper().removeprefix("CAP_") in CAPABILITIES else None


def option_reason(name, value):
    if name == "privileged":
        return None if value.lower() in {"false", "0", "f"} else "--privileged"
    if name in {"device", "device-cgroup-rule"}:
        return host_path(value.split(":")[0]) if name == "device" else "a device rule"
    if name == "volume":
        return host_path(value.split(":")[0]) if ":" in value else None
    if name == "mount":
        fields = dict(part.partition("=")[::2] for part in value.split(","))
        return host_path(fields.get("source") or fields.get("src") or "")
    if name in {"cgroupns", "pid"} and value == "host":
        return f"--{name}=host"
    if name == "cap-add":
        return capability(value)
    return None


def image_command(docker, image):
    """What the image starts by itself. An image that is not here yet stays unknown."""
    found = subprocess.run([docker, "image", "inspect", "--format", "{{json .Config}}", image], capture_output=True, text=True)
    config = json.loads(found.stdout) if found.returncode == 0 else {}
    return config.get("Entrypoint") or [], config.get("Cmd") or []


def run_reason(docker, args):
    options, rest = run_options(args)
    for name, value in options:
        reason = option_reason(name, value)
        if reason:
            return reason
    if not rest:
        return None
    entrypoint, command = image_command(docker, rest[0])
    own = [value for name, value in options if name == "entrypoint"]
    if own:
        entrypoint, command = own, []
    return system_service(entrypoint, rest[1:] or command)


def words(value):
    return value if isinstance(value, list) else [value] if value else []


def compose_reason(docker, args):
    at = skip_options(args, COMPOSE_VALUES)
    if args[at:at + 1] not in (["up"], ["run"], ["create"]):
        return None
    shown = subprocess.run([docker, "compose", *args[:at], "config", "--format", "json"], capture_output=True, text=True)
    if shown.returncode != 0:
        return None  # the real command explains what is wrong with the file
    for service in (json.loads(shown.stdout).get("services") or {}).values():
        entrypoint, command = words(service.get("entrypoint")), words(service.get("command"))
        if not (entrypoint and command) and service.get("image"):
            own_entrypoint, own_command = image_command(docker, service["image"])
            command = command or ([] if entrypoint else own_command)
            entrypoint = entrypoint or own_entrypoint
        reasons = [
            "privileged: true" if service.get("privileged") else None,
            *(host_path(volume.get("source") or "") for volume in service.get("volumes") or [] if volume.get("type") == "bind"),
            *(host_path(device.get("source") or "" if isinstance(device, dict) else device.split(":")[0]) for device in service.get("devices") or []),
            *(capability(name) for name in service.get("cap_add") or []),
            "cgroup: host" if service.get("cgroup") == "host" else None,
            "pid: host" if service.get("pid") == "host" else None,
            system_service(entrypoint, command),
        ]
        reason = next(filter(None, reasons), None)
        if reason:
            return reason
    return None


def refusal(docker, args):
    args = args[skip_options(args, GLOBAL_VALUES):]
    if args[:1] == ["container"]:
        args = args[1:]
    if args[:1] in (["run"], ["create"]):
        return run_reason(docker, args[1:])
    if args[:1] == ["exec"]:
        options, _ = run_options(args[1:])
        return next((option_reason(name, value) for name, value in options if name == "privileged"), None)
    if args[:1] == ["compose"]:
        return compose_reason(docker, args[1:])
    return None


def main():
    tool = Path(sys.argv[0]).name
    args = sys.argv[1:]
    reason = refusal(find_real(tool), args)
    if reason:
        sys.exit(
            f"Refused a container with {reason}: it can end the desktop session of the person at this computer. "
            "Test the script without a container or with faked commands, or ask for a separate test machine."
        )
    run_real(tool, args)


if __name__ == "__main__":
    main()
