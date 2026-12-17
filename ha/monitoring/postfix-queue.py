#!/usr/bin/env python3
"""Check recent Postfix deferrals using a read-only postqueue -j command."""

import argparse
import json
import subprocess
import sys
import time


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--threshold", type=int, default=30)
    parser.add_argument("--age-hours", type=int, default=6)
    parser.add_argument("command", nargs=argparse.REMAINDER)
    args = parser.parse_args()
    if args.threshold < 1 or args.age_hours < 1:
        parser.error("threshold and age-hours must be positive")
    command = args.command
    if command[:1] == ["--"]:
        command = command[1:]
    if not command:
        command = ["postqueue", "-j"]

    now = time.time()
    cutoff = now - args.age_hours * 3600
    deferred = set()
    recent = set()
    try:
        snapshot = subprocess.run(command, capture_output=True, text=True, check=True)
        for line in snapshot.stdout.splitlines():
            row = json.loads(line)
            queue_name, queue_id, arrival = (
                row["queue_name"], row["queue_id"], row["arrival_time"]
            )
            if (
                not isinstance(queue_name, str)
                or not isinstance(queue_id, str)
                or type(arrival) is not int
                or not 0 < arrival <= now + 60
            ):
                raise ValueError("invalid queue record")
            if queue_name == "deferred":
                deferred.add(queue_id)
                if arrival > cutoff:
                    recent.add(queue_id)
    except (OSError, subprocess.CalledProcessError, KeyError, TypeError, ValueError):
        print("UNKNOWN: could not read a valid Postfix queue snapshot", file=sys.stderr)
        return 3

    critical = len(recent) >= args.threshold
    status = "CRITICAL" if critical else "OK"
    print(
        f"{status}: {len(recent)} deferred messages younger than {args.age_hours}h"
        f" (threshold {args.threshold}), {len(deferred)} deferred total"
    )
    return 2 if critical else 0


if __name__ == "__main__":
    sys.exit(main())
