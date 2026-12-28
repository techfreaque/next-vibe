#!/usr/bin/env python3
"""Read merged app and hub logs from stdin and emit one JSON row per measured turn.

Include both replicas and enough earlier logs to observe the page joins. A
disconnect without a matching join, a hub that disappears without a leave, and
a turn without a witnessed last departure do not produce a measurement.
"""

import json
import sys
from collections import defaultdict

MARKER = "[Incognito page contact] "


def observations(lines):
    for line in lines:
        if MARKER not in line:
            continue
        try:
            event, _ = json.JSONDecoder().raw_decode(line.split(MARKER, 1)[1])
        except ValueError:
            continue
        yield event


def measured_turns(events):
    # Across hubs, read from event times rather than log collection order.
    # Treat a page joining in the same millisecond as a finish as present.
    active_pages = defaultdict(set)
    last_departure = {}
    kind_order = {"left": 0, "joined": 1, "finished": 2}
    for event in sorted(events, key=lambda e: (e["at"], kind_order[e["kind"]])):
        chat = event["chat"]
        pages = active_pages[chat]
        at = event["at"]
        match event["kind"]:
            case "joined":
                pages.add(event["connection"])
                last_departure.pop(chat, None)
            case "left":
                connection = event["connection"]
                if connection not in pages:
                    last_departure.pop(chat, None)
                    continue
                pages.remove(connection)
                if not pages:
                    last_departure[chat] = at
            case "finished":
                departure = last_departure.get(chat)
                if departure is not None and event["startedAt"] <= departure < at:
                    yield {
                        "finishedAt": at,
                        "msAfterLastPageContact": at - departure,
                        "wholeTurnReportedModelUsd": event["reportedModelUsd"],
                        "wholeTurnEstimatedModelUsd": event["estimatedModelUsd"],
                        "wholeTurnDeductedCredits": event["deductedCredits"],
                    }


if __name__ == "__main__":
    for turn in measured_turns(observations(sys.stdin)):
        print(json.dumps(turn))
