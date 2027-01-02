#!/usr/bin/env python3
"""Refuse commands that end processes a coding agent did not start.

`pkill -P` with a fallback of 1 ended the whole desktop session of the person
at the computer: every program of theirs hangs below process 1.
"""

from pathlib import Path
import sys

from next_command import run_real

SESSION_VERBS = {
    "default", "emergency", "exit", "halt", "hibernate", "hybrid-sleep", "isolate", "kexec", "kill-session",
    "kill-user", "poweroff", "reboot", "rescue", "soft-reboot", "suspend", "suspend-then-hibernate",
    "terminate-seat", "terminate-session", "terminate-user",
}
DESKTOP = {"systemd", "sddm", "kwin_wayland", "kwin_x11", "plasmashell", "Xorg", "Xwayland", "dbus-broker", "dbus-broker-lau"}
SIGNAL_VALUES = {"-s", "--signal", "-n", "-q", "--queue"}


def pids(args):
    """The targets of `kill`. Only the first word can be a signal such as -9."""
    found, index, plain = [], 0, False
    while index < len(args):
        word = args[index]
        if not plain and word == "--":
            plain = True
        elif not plain and word in SIGNAL_VALUES:
            index += 1
        elif plain or not word.startswith("-") or (index > 0 and word[1:].isdigit()):
            found.append(word)
        index += 1
    return found


def belongs_to_desktop(pid):
    if pid in {"0", "1", "-1"}:
        return True
    try:
        return Path(f"/proc/{int(pid.lstrip('-'))}/comm").read_text().strip() in DESKTOP
    except (OSError, ValueError):
        return False


def refusal(tool, args):
    if tool in {"pkill", "killall"}:
        return f"{tool} ends every process that matches, also those of other agents and of the person here"
    if tool == "kill" and any(belongs_to_desktop(pid) for pid in pids(args)):
        return "this process belongs to the system or the desktop"
    if tool in {"systemctl", "loginctl"} and any(arg in SESSION_VERBS for arg in args):
        return f"{tool} would end the session of the person here"
    return None


def main():
    tool, args = Path(sys.argv[0]).name, sys.argv[1:]
    reason = refusal(tool, args)
    if reason:
        sys.exit(f"Refused: {reason}. Keep the number of each process you start (`cmd & PID=$!`) and stop it with `kill $PID`.")
    run_real(tool, args)


if __name__ == "__main__":
    main()
