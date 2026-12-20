"""Deploy drain policy: should a draining node keep waiting for its work?

`scripts/ha-node-drain.sh app-wait` pipes the app's two drain status files
(`status-next.json`, `status-server.json`, one JSON object per line, written
every second by src/vibe/platforms/web/drain.ts) into this script and acts on
the first word of the single output line:

    <verdict> <busy> <wsClients> <hubDrained 0|1> <summary...>

Verdicts:
    unknown   fewer than two fresh status files (the script keeps polling and
              fails once no fresh status arrived for the stall limit)
    idle      no busy work at all
    wait      busy, and every item still makes progress
    stalled   at least one item made no progress for --stall seconds: a leak
              (or a hung item). The summary starts with STALLED[...] naming
              the ids. The deploy fails fast and leaves the app running.
    ceiling   everything still progresses, but the node has drained for
              --max-wait seconds: the safety net. The deploy fails loudly.
    restartable   at the ceiling, every busy entry is a marked Refusal Index
                  pair or its loop, with no connected WS clients. The shell
                  separately verifies the shed, edge isolation and serving peer.

Progress signals per item (from the status files):
    AI loops  idleMs = time since the last stream part or phase change. A loop
              that awaits a dispatched tool call (pendingTools) streams
              nothing by design; it is reported as waiting on that tool and
              is bounded only by the ceiling.
    AI runs   judged through the loop with the same id when one is active
              (the run wraps the loop), otherwise by their own idleMs.
    HTTP      the request that went longest without progress (start or last
              streamed body chunk).
    tasks     async tool tasks and cron attempts carry no progress signal:
              judged by their age.
HTTP, tasks and counters without detail are judged only while no AI loop or
run on the node is alive: they often wait on that AI work (a headless run's
request, a loop's async tool task). Once the AI work is gone, they are judged.
Status files of an image without idleMs fall back to min(age, drain elapsed),
i.e. the old fixed-timeout behaviour.

--soft (the AI soft drain, `ha-node-drain.sh soft-drain`): the node still
serves everything except new AI runs, which its edge sends to the peer. Only
the AI loops and runs that already existed when the soft drain began count
(age >= elapsed; an item without an age counts too). HTTP, tasks and anything
started later are ignored here: the full drain that follows waits for them.
Same verdicts and the same stall / ceiling rules over those items.

No dependencies beyond the standard library (runs on the HA hosts).
Tests: scripts/test-ha-drain-policy.py.
"""
import argparse
import datetime
import json
import sys

FRESH_SECONDS = 10


def fmt_age(seconds):
    """Compact duration for log lines: 45s, 28m03s, 1h02m."""
    seconds = max(0, int(seconds))
    if seconds < 60:
        return "%ds" % seconds
    if seconds < 3600:
        return "%dm%02ds" % (seconds // 60, seconds % 60)
    return "%dh%02dm" % (seconds // 3600, (seconds % 3600) // 60)


def _seconds(ms):
    return ms / 1000.0 if isinstance(ms, (int, float)) else None


class Item:
    """One piece of busy work and how long it has gone without progress."""

    def __init__(self, label, idle, age=None, ai=False, tool_wait=None, extra=""):
        self.label = label
        self.idle = idle
        self.age = age
        self.ai = ai
        self.tool_wait = tool_wait
        self.extra = extra

    def describe(self):
        parts = []
        if self.age is not None:
            parts.append("age=" + fmt_age(self.age))
        parts.append("idle=" + fmt_age(self.idle))
        if self.tool_wait:
            parts.append("waiting-on-tool=" + ",".join(self.tool_wait))
        if self.extra:
            parts.append(self.extra)
        return "%s[%s]" % (self.label, " ".join(parts))


def parse_statuses(lines, now):
    """Fresh status objects (written within FRESH_SECONDS) from raw lines."""
    fresh = []
    for line in lines:
        line = line.strip()
        if not line:
            continue
        try:
            status = json.loads(line)
            at = datetime.datetime.fromisoformat(status["at"].replace("Z", "+00:00"))
        except (ValueError, KeyError, TypeError, AttributeError):
            continue
        if (now - at).total_seconds() > FRESH_SECONDS:
            continue
        fresh.append(status)
    return fresh


def _items(status, elapsed):
    """Busy items of one process. Legacy entries without idleMs count from drain start."""
    role = status.get("role", "?")
    counts = status.get("counts") or {}
    work = status.get("activeAiWork") or {}
    items = []

    def legacy_idle(entry):
        age = _seconds(entry.get("ageMs"))
        return min(age, elapsed) if age is not None else elapsed

    def owner_suffix(entry, fallback=None):
        thread_id = entry.get("threadId") or (fallback.get("threadId") if fallback else None)
        user_id = entry.get("userId") or (fallback.get("userId") if fallback else None)
        lead_id = entry.get("leadId") or (fallback.get("leadId") if fallback else None)
        parts = []
        if thread_id:
            parts.append("thread=%s" % thread_id)
        if user_id:
            parts.append("user=%s" % user_id)
        elif lead_id:
            parts.append("lead=%s" % lead_id)
        return (" " + " ".join(parts)) if parts else ""

    loops = work.get("loops") or []
    loop_by_id = {}
    loop_raw_by_id = {}
    for loop in loops:
        idle = _seconds(loop.get("idleMs"))
        holds = loop.get("creditHoldIds") or []
        item = Item(
            "%s.loop=%s" % (role, loop.get("id")),
            idle if idle is not None else legacy_idle(loop),
            _seconds(loop.get("ageMs")),
            ai=True,
            tool_wait=list(loop.get("pendingTools") or []) or None,
            extra="phase=%s%s%s"
            % (
                loop.get("phase"),
                " holds=%d" % len(holds) if holds else "",
                owner_suffix(loop),
            ),
        )
        loop_by_id[loop.get("id")] = item
        loop_raw_by_id[loop.get("id")] = loop
        items.append(item)

    runs = work.get("runs") or []
    for run in runs:
        loop = loop_by_id.get(run.get("id"))
        loop_raw = loop_raw_by_id.get(run.get("id"))
        label = "%s.run=%s" % (role, run.get("id"))
        extra = "kind=%s phase=%s%s" % (
            run.get("kind"),
            run.get("phase"),
            owner_suffix(run, loop_raw),
        )
        if loop is not None:
            # The run wraps this loop: its liveness is the loop's.
            items.append(Item(label, loop.idle, _seconds(run.get("ageMs")), ai=True,
                              tool_wait=loop.tool_wait, extra=extra + " via-loop"))
            continue
        idle = _seconds(run.get("idleMs"))
        aborted_for = _seconds(run.get("abortedForMs"))
        if aborted_for is not None and run.get("phase") == "executing":
            # Told to stop: it unwinds, or the app releases it as an orphan
            # within a minute (active-loops ORPHAN_RUN_AFTER_ABORT_MS). Its
            # clock starts at the stop, not at its last progress.
            idle = min(idle, aborted_for) if idle is not None else aborted_for
            extra += " unwinding"
        if run.get("where"):
            extra += " where=" + ",".join(str(phase) for phase in run.get("where"))
        items.append(Item(label, idle if idle is not None else legacy_idle(run),
                          _seconds(run.get("ageMs")), ai=True, extra=extra))

    tasks = status.get("tasksDetail")
    if isinstance(tasks, list):
        for task in tasks:
            age = _seconds(task.get("ageMs")) or 0.0
            items.append(Item("%s.task=%s" % (role, task.get("id")), age, age,
                              extra="label=" + str(task.get("label", "?")).replace(" ", "_")))

    http_count = counts.get("http", 0)
    if http_count:
        stalest = status.get("stalestHttpRequest") or {}
        oldest = status.get("oldestHttpRequest") or {}
        source = stalest or oldest
        idle = _seconds(stalest.get("idleMs"))
        if idle is None:
            age = _seconds(oldest.get("ageMs"))
            idle = min(age, elapsed) if age is not None else elapsed
        items.append(Item(
            "%s.http=%d" % (role, http_count), idle, _seconds(source.get("ageMs")),
            extra="stalest=%s_%s_%s_req=%s" % (source.get("method", "?"), source.get("endpoint", "?"),
                                               source.get("phase", "?"), source.get("requestId")),
        ))

    # Counters the details above do not cover (new kinds, or detail missing):
    # no progress signal at all, so they count from drain start.
    detailed = {"loops": len(loops), "runs": len(runs), "http": http_count,
                "tasks": len(tasks) if isinstance(tasks, list) else 0}
    for key, value in counts.items():
        if key.startswith("ws") or not isinstance(value, (int, float)):
            continue
        missing = int(value) - detailed.get(key, 0)
        if missing > 0:
            items.append(Item("%s.%s=%d" % (role, key, missing), elapsed, ai=key in ("loops", "runs"),
                              extra="no-detail"))
    return items


def only_restartable_pairs(statuses):
    """Match complete per-process counters and positively identified runs."""
    if {status.get("role") for status in statuses} != {"next", "server"}:
        return False

    for status in statuses:
        counts = status.get("counts") or {}
        work = status.get("activeAiWork") or {}
        loops, runs = work.get("loops"), work.get("runs")
        if not isinstance(loops, list) or not isinstance(runs, list):
            return False
        if counts.get("loops") != len(loops) or counts.get("runs") != len(runs):
            return False
        if status["role"] == "server" and counts.get("wsClients") != 0:
            return False
        if any(value != 0 for key, value in counts.items()
               if key not in {"loops", "runs", "wsConnectors"}):
            return False
        if (status.get("tasksDetail") or status.get("oldestHttpRequest")
                or status.get("stalestHttpRequest")):
            return False

        by_id = {}
        for run in runs:
            run_id = run.get("id")
            if (not isinstance(run_id, str) or not run_id or run_id in by_id
                    or run.get("kind") != "headless"
                    or run.get("restartableRefusalIndexPair") is not True
                    or not run.get("userId") or not run.get("threadId")
                    or run.get("leadId")):
                return False
            by_id[run_id] = run

        seen = set()
        for loop in loops:
            loop_id = loop.get("id")
            run = by_id.get(loop_id)
            if (run is None or loop_id in seen or loop.get("leadId")
                    or loop.get("pendingTools")
                    or loop.get("userId") != run["userId"]
                    or loop.get("threadId") != run["threadId"]):
                return False
            seen.add(loop_id)

    return True


def decide(statuses, elapsed, stall, max_wait):
    """Pure decision over the fresh statuses. Returns (verdict, busy, ws, hub, summary)."""
    busy, ws, hub_drained = 0, 0, False
    for status in statuses:
        counts = status.get("counts") or {}
        if status.get("role") == "server" and status.get("wsClosed") is True and counts.get("wsClients") == 0:
            hub_drained = True
        for key, value in counts.items():
            if not isinstance(value, (int, float)):
                continue
            if key.startswith("ws"):
                if key == "wsClients":
                    ws += int(value)
            else:
                busy += int(value)
    if len(statuses) != 2:
        return ("unknown", busy, ws, hub_drained, "waiting for both drain status files")
    if busy == 0:
        return ("idle", 0, ws, hub_drained, "idle")

    items = [item for status in statuses for item in _items(status, elapsed)]
    # Released orphans are not work (the app no longer waits for them); name
    # them so the deploy log shows what the app gave up on.
    orphans = [
        "%s.orphan=%s[age=%s kind=%s%s]" % (
            status.get("role", "?"), orphan.get("id"),
            fmt_age(_seconds(orphan.get("ageMs")) or 0), orphan.get("kind"),
            " where=" + ",".join(str(p) for p in orphan.get("where")) if orphan.get("where") else "")
        for status in statuses
        for orphan in ((status.get("activeAiWork") or {}).get("orphans") or [])
    ]

    def is_stalled(item):
        return item.idle >= stall and not item.tool_wait

    ai_alive = any(item.ai and not is_stalled(item) for item in items)
    stalled = [item for item in items if is_stalled(item) and (item.ai or not ai_alive)]
    items.sort(key=lambda item: -item.idle)
    summary = " ".join(item.describe() for item in items) or "busy=%d (no detail)" % busy
    if orphans:
        summary += " " + " ".join(orphans)
    if stalled:
        ids = " ".join(item.label for item in stalled)
        return ("stalled", busy, ws, hub_drained,
                "STALLED[%s no progress for >=%s] %s" % (ids, fmt_age(stall), summary))
    if elapsed >= max_wait:
        verdict = "restartable" if only_restartable_pairs(statuses) else "ceiling"
        return (verdict, busy, ws, hub_drained, summary)
    return ("wait", busy, ws, hub_drained, summary)


# An item younger than the soft drain (minus this slack for status-file lag)
# started after it: it is the full drain's business, not the soft drain's.
SOFT_START_SLACK_SECONDS = 2


def decide_soft(statuses, elapsed, stall, max_wait):
    """AI work that predates the soft drain. Returns (verdict, busy, ws, hub, summary)."""
    _, _, ws, hub_drained, _ = decide(statuses, elapsed, stall, max_wait)
    if len(statuses) != 2:
        return ("unknown", 0, ws, hub_drained, "waiting for both drain status files")
    items = [
        item
        for status in statuses
        for item in _items(status, elapsed)
        if item.ai and (item.age is None or item.age >= elapsed - SOFT_START_SLACK_SECONDS)
    ]
    if not items:
        return ("idle", 0, ws, hub_drained, "no AI work from before the soft drain")
    items.sort(key=lambda item: -item.idle)
    summary = " ".join(item.describe() for item in items)
    stalled = [item for item in items if item.idle >= stall and not item.tool_wait]
    if stalled:
        ids = " ".join(item.label for item in stalled)
        return ("stalled", len(items), ws, hub_drained,
                "STALLED[%s no progress for >=%s] %s" % (ids, fmt_age(stall), summary))
    if elapsed >= max_wait:
        return ("ceiling", len(items), ws, hub_drained, summary)
    return ("wait", len(items), ws, hub_drained, summary)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.split("\n", 1)[0])
    parser.add_argument("--elapsed", type=float, required=True, help="seconds since the drain request")
    parser.add_argument("--stall", type=float, required=True, help="no-progress limit (seconds)")
    parser.add_argument("--max-wait", type=float, required=True, help="hard ceiling (seconds)")
    parser.add_argument("--soft", action="store_true",
                        help="only AI work that predates the soft drain (--elapsed seconds ago)")
    args = parser.parse_args(argv)
    now = datetime.datetime.now(datetime.timezone.utc)
    verdict, busy, ws, hub, summary = (decide_soft if args.soft else decide)(
        parse_statuses(sys.stdin, now), args.elapsed, args.stall, args.max_wait)
    print(verdict, busy, ws, int(hub), summary)


if __name__ == "__main__":
    main()
