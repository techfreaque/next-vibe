#!/usr/bin/env python3
"""Expire old, single-recipient SMTP quota deferrals from a configured sender."""

import argparse
import json
import re
import subprocess
import sys
import time

# Match the SMTP reply immediately after Postfix's remote-server attribution.
# A connection error or a recipient-controlled URL is not SMTP quota evidence.
OVER_QUOTA = re.compile(r"^host [^\r\n]+? said: 4\d{2}[- ]4\.2\.2(?:\s|$)")
QUEUE_ID = re.compile(r"[A-Za-z0-9]+")
RETRY_HOURS = 24


def quota_candidates(snapshot, sender, now):
    """Return unique queue entries whose entire pending delivery is over quota."""
    unique = {}
    seen = set()
    for line in snapshot.splitlines():
        row = json.loads(line)
        queue_id = row["queue_id"]
        arrival = row["arrival_time"]
        recipients = row["recipients"]
        if not QUEUE_ID.fullmatch(queue_id) or queue_id == "ALL":
            raise ValueError("invalid queue ID")
        if type(arrival) is not int or not 0 < arrival <= now + 60:
            raise ValueError("invalid arrival time")
        if not isinstance(recipients, list):
            raise ValueError("invalid recipient list")
        if queue_id in seen:
            unique.pop(queue_id, None)
            continue
        seen.add(queue_id)
        if (
            row["queue_name"] != "deferred"
            or row["sender"].lower() != sender
            or row.get("forced_expire", False)
            or now - arrival < RETRY_HOURS * 3600
            or len(recipients) != 1
        ):
            continue
        recipient = recipients[0]
        if OVER_QUOTA.match(recipient.get("delay_reason", "")):
            unique[queue_id] = (arrival, recipient["address"])
    return unique


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sender", required=True, type=str.lower)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+", args.sender):
        parser.error("sender must be a single envelope address")

    command = ["docker", "compose", "exec", "-T", "postfix-mailcow"]
    try:
        now = time.time()
        listing = [*command, "postqueue", "-j"]
        snapshot = subprocess.check_output(listing, text=True)
        candidates = quota_candidates(snapshot, args.sender, now)
        if not args.apply or not candidates:
            print(f"Postfix quota expiry: {len(candidates)} eligible, 0 submitted")
            return 0

        # A queue ID can be reused. Require a second independent deferred
        # snapshot with the same arrival and recipient before expiring it.
        snapshot = subprocess.check_output(listing, text=True)
        current = quota_candidates(snapshot, args.sender, now)
        ids = sorted(key for key, evidence in candidates.items() if current.get(key) == evidence)
        if ids:
            result = subprocess.run(
                [*command, "postsuper", "-e", "-", "deferred"],
                input="\n".join(ids) + "\n",
                capture_output=True,
                text=True,
                check=True,
            )
            # Postsuper also reports skipped files. Log the count it confirmed.
            summary = re.search(r"Force-expired: (\d+) messages?", result.stderr, re.I)
            print(
                f"Postfix quota expiry: {len(candidates)} eligible, "
                f"{len(ids)} submitted, {summary[1] if summary else 'unconfirmed'} marked"
            )
        else:
            print(f"Postfix quota expiry: {len(candidates)} eligible, 0 submitted")
        return 0
    except (OSError, subprocess.CalledProcessError, KeyError, TypeError, ValueError):
        print("Postfix quota expiry: snapshot or expiration command failed", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
