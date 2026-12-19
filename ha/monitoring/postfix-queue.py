#!/usr/bin/env python3
"""Check a Postfix queue using a read-only postqueue -j command.

Default (mailcow): critical when --threshold deferred messages arrived within
--age-hours. A relay that should hold nothing for long (S2's Microsoft relay)
adds --max-total (all queue entries) and --max-deferred-age-minutes (the
oldest deferred message); each is off unless given.
"""

import argparse
import json
import subprocess
import sys
import time


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--threshold", type=int, default=30)
    parser.add_argument("--age-hours", type=int, default=6)
    parser.add_argument("--max-total", type=int, default=0)
    parser.add_argument("--max-deferred-age-minutes", type=int, default=0)
    parser.add_argument("command", nargs=argparse.REMAINDER)
    args = parser.parse_args()
    if args.threshold < 1 or args.age_hours < 1:
        parser.error("threshold and age-hours must be positive")
    if args.max_total < 0 or args.max_deferred_age_minutes < 0:
        parser.error("max-total and max-deferred-age-minutes must not be negative")
    command = args.command
    if command[:1] == ["--"]:
        command = command[1:]
    if not command:
        command = ["postqueue", "-j"]

    now = time.time()
    cutoff = now - args.age_hours * 3600
    deferred = set()
    recent = set()
    entries = set()
    oldest_deferred = None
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
            entries.add(queue_id)
            if queue_name == "deferred":
                deferred.add(queue_id)
                if oldest_deferred is None or arrival < oldest_deferred:
                    oldest_deferred = arrival
                if arrival > cutoff:
                    recent.add(queue_id)
    except (OSError, subprocess.CalledProcessError, KeyError, TypeError, ValueError):
        print("UNKNOWN: could not read a valid Postfix queue snapshot", file=sys.stderr)
        return 3

    oldest_minutes = (
        None if oldest_deferred is None else int((now - oldest_deferred) // 60)
    )
    critical = len(recent) >= args.threshold
    if args.max_total and len(entries) >= args.max_total:
        critical = True
    if (
        args.max_deferred_age_minutes
        and oldest_minutes is not None
        and oldest_minutes >= args.max_deferred_age_minutes
    ):
        critical = True
    status = "CRITICAL" if critical else "OK"
    line = (
        f"{status}: {len(recent)} deferred messages younger than {args.age_hours}h"
        f" (threshold {args.threshold}), {len(deferred)} deferred total"
    )
    if args.max_total:
        line += f", {len(entries)} queued (limit {args.max_total})"
    if args.max_deferred_age_minutes:
        age = "none" if oldest_minutes is None else f"{oldest_minutes} min"
        line += (
            f", oldest deferred {age} (limit {args.max_deferred_age_minutes} min)"
        )
    print(line)
    return 2 if critical else 0


if __name__ == "__main__":
    sys.exit(main())
