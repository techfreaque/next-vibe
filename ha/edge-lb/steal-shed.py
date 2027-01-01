#!/usr/bin/env python3
"""Steal shed: withdraw this node's edge from DNS during sustained host CPU steal.

Some VPS hosts lose most of a vCPU to the hypervisor in bursts (prod S1
2026-12-18/19: 66-77 % steal at midnight, smaller bursts every 5 minutes).
The node's app already prefers the peer (`prefer-peer.<node>` in the Caddy
drain directory), but clients whose DNS answer is this node still pass its
starved edge, and readiness misses made DNS drop and restore the address
every few minutes.

This loop samples the VM-wide steal share from /proc/stat. When it stays
high it creates `shed.<node>` in the Caddy drain directory; the edge then
answers readiness probes with `X-HA-Shed: host-cpu-steal` and both DNS
health daemons drop the address while another node serves
(ha/edge-dns/health/ha-dns-health.sh keeps it when nothing else serves). The
marker goes away after steal stayed low for a quiet period and the shed has
lasted a minimum time, so a burst pattern does not flap the zone.

Every switch prints one line (journald); host-evidence.py turns it into a
warning naming the hosting vendor (HA_HOST_VENDOR in /etc/ha-failover/ha.env).
"""

import glob
import json
import os
import sys
import time
from collections import deque

HA_ENV = "/etc/ha-failover/ha.env"


def read_env(path=HA_ENV):
    values = {}
    try:
        with open(path, encoding="utf-8") as handle:
            for line in handle:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                values[key.strip()] = value.strip().strip('"').strip("'")
    except OSError:
        pass
    return values


def read_steal_ticks(path="/proc/stat"):
    """(steal, total) jiffies of the aggregate cpu line; guest is inside user."""
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            if line.startswith("cpu "):
                fields = [int(value) for value in line.split()[1:9]]
                return fields[7], sum(fields)
    raise ValueError("no aggregate cpu line")


CGROUP_DOCKER_GLOB = "/sys/fs/cgroup/system.slice/docker-*.scope/cpu.stat"
DOCKER_CONTAINERS_DIR = "/var/lib/docker/containers"
CONTAINER_CPU_BUSY_PCT = 60
CONTAINER_CPU_RING = 24
# The newest samples (15 s) that show whether the steal is still on.
LATEST_SAMPLES = 3


def read_cpu_ticks(path="/proc/stat"):
    """(busy, steal, total) jiffies of the aggregate cpu line.

    busy excludes idle, iowait and steal; guest time is inside user."""
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            if line.startswith("cpu "):
                f = [int(value) for value in line.split()[1:9]]
                total = sum(f)
                return total - f[3] - f[4] - f[7], f[7], total
    raise ValueError("no aggregate cpu line")


def read_container_usage(pattern=CGROUP_DOCKER_GLOB):
    """{container id: cumulative CPU usec} from each Docker scope's cpu.stat."""
    usage = {}
    for path in glob.glob(pattern):
        scope = os.path.basename(os.path.dirname(path))
        container = scope[len("docker-"):-len(".scope")]
        try:
            with open(path, encoding="utf-8") as handle:
                for line in handle:
                    if line.startswith("usage_usec "):
                        usage[container] = int(line.split()[1])
                        break
        except (OSError, ValueError):
            continue
    return usage


def container_name(container, cache, directory=DOCKER_CONTAINERS_DIR):
    """Compose name from Docker's own config (no docker CLI call per sample)."""
    if container not in cache:
        name = container[:12]
        try:
            with open(os.path.join(directory, container, "config.v2.json"), encoding="utf-8") as handle:
                name = str(json.load(handle).get("Name", "")).lstrip("/") or name
        except (OSError, ValueError):
            pass
        cache[container] = name
    return cache[container]


def container_cpu_sample(previous, current, elapsed_s, names):
    """Scheduler-charged vCPUs between readings, highest first.

    On kernels without PARAVIRT_TIME_ACCOUNTING these charges can include
    stolen time. The aggregate /proc/stat counters measure guest busy and steal.
    """
    if elapsed_s <= 0:
        return []
    used = []
    for container, usec in current.items():
        before = previous.get(container)
        if before is None or usec < before:
            continue
        vcpus = (usec - before) / 1_000_000 / elapsed_s
        if vcpus >= 0.01:
            used.append((container_name(container, names), round(vcpus, 2)))
    return sorted(used, key=lambda item: -item[1])


def write_container_cpu(path, ring):
    """Atomic JSON ring the app reads into its lag rows (who held the CPU)."""
    tmp = f"{path}.tmp"
    with open(tmp, "w", encoding="utf-8") as handle:
        json.dump({"samples": list(ring)}, handle, separators=(",", ":"))
    os.chmod(tmp, 0o644)
    os.replace(tmp, path)


class StealWindow:
    """Steal share over the trailing window, from per-sample (steal, total) jiffy deltas.

    Prod S1 2026-12-24: the host steals 25-60 % in the first seconds of nearly every
    minute while the rest of the minute sits near 10 %. A 5 s sample compared with
    the threshold saw one of those spikes every ~40 s, so the quiet period needed to
    end a shed (every sample below the threshold for 600 s) never completed and the
    shed held for hours at a minute-average steal of 14 %. The policy now judges the
    share over the window, which weighs a spike by how long it lasted."""

    def __init__(self, samples):
        self.deltas = deque(maxlen=max(1, samples))

    def add(self, steal, total):
        self.deltas.append((steal, total))

    def pct(self, samples=None):
        """Share over the whole window, or over its newest samples."""
        deltas = list(self.deltas)[-samples:] if samples else self.deltas
        total = sum(t for _, t in deltas)
        return round(100 * sum(s for s, _ in deltas) / total) if total > 0 else 0


class Shed:
    """Hysteresis over steal samples; pure, so the policy is testable."""

    def __init__(self, enter_pct, enter_window, enter_count, exit_pct, exit_quiet_s, min_shed_s,
                 shedding=False, since=None, now=0.0):
        self.enter_pct = enter_pct
        self.enter_count = enter_count
        self.exit_pct = exit_pct
        self.exit_quiet_s = exit_quiet_s
        self.min_shed_s = min_shed_s
        self.recent = deque(maxlen=enter_window)
        self.shedding = shedding
        self.since = since if since is not None else now
        # After a restart while shedding, require a full quiet period again.
        self.last_high = now if shedding else None

    def observe(self, now, pct, latest_pct=None):
        """Record one window share; return "on", "off" or None.

        `latest_pct` is the share of the newest samples. The window still reads high for
        most of a minute after a burst: 19 of the 32 withdrawals of S1 from 2026-12-25 to
        2027-01-01 came when the steal had already dropped, and each lasted 15 minutes
        or more. So a withdrawal needs a burst that is still on."""
        self.recent.append(pct)
        if pct >= self.exit_pct:
            self.last_high = now
        if not self.shedding:
            high = sum(1 for value in self.recent if value >= self.enter_pct)
            still_on = latest_pct is None or latest_pct >= self.enter_pct
            if high >= self.enter_count and still_on:
                self.shedding = True
                self.since = now
                self.last_high = now
                return "on"
            return None
        quiet_since = self.last_high if self.last_high is not None else self.since
        if now - self.since >= self.min_shed_s and now - quiet_since >= self.exit_quiet_s:
            self.shedding = False
            self.recent.clear()
            return "off"
        return None


def main():
    env = {**read_env(), **os.environ}
    node = env.get("HA_NODE")
    drain_dir = env.get("HA_CADDY_DRAIN_DIR")
    if not node or not drain_dir:
        print("steal shed: HA_NODE and HA_CADDY_DRAIN_DIR are required", flush=True)
        return 2
    vendor = env.get("HA_HOST_VENDOR") or "the hosting provider"
    sample_s = float(env.get("HA_SHED_SAMPLE_S", "5"))
    marker = os.path.join(drain_dir, f"shed.{node}")
    now = time.monotonic()
    shedding = os.path.exists(marker)
    window = StealWindow(round(float(env.get("HA_SHED_WINDOW_S", "60")) / sample_s))
    shed = Shed(
        enter_pct=float(env.get("HA_SHED_ENTER_PCT", "30")),
        enter_window=int(env.get("HA_SHED_ENTER_WINDOW", "12")),
        enter_count=int(env.get("HA_SHED_ENTER_COUNT", "8")),
        exit_pct=float(env.get("HA_SHED_EXIT_PCT", "30")),
        exit_quiet_s=float(env.get("HA_SHED_EXIT_QUIET_S", "600")),
        min_shed_s=float(env.get("HA_SHED_MIN_S", "900")),
        shedding=shedding,
        now=now,
    )
    print(
        f"steal shed started: node={node} shedding={str(shedding).lower()} vendor={vendor}",
        flush=True,
    )
    # Per-container CPU next to the steal share: a lag row that blames "other
    # host processes" (prod y37fecNU3E 2026-12-19 17:04 S1: 68% host busy,
    # 2.3 s host CPU pressure vs 0.8 s in the app's cgroup) names who held the
    # CPUs. The ring goes to HA_HOST_CPU_FILE (a path the app container
    # mounts). Persist attribution when busy or when steal is elevated: high
    # steal limits the share the guest can spend busy, so the busy threshold
    # alone omits the very windows in which readiness is most likely to miss.
    cpu_file = env.get("HA_HOST_CPU_FILE") or None
    if cpu_file:
        os.makedirs(os.path.dirname(cpu_file), mode=0o755, exist_ok=True)
        os.chmod(os.path.dirname(cpu_file), 0o755)
    names = {}
    ring = deque(maxlen=CONTAINER_CPU_RING)
    previous = read_cpu_ticks()
    previous_usage = read_container_usage()
    previous_at = time.monotonic()
    while True:
        time.sleep(sample_s)
        try:
            current = read_cpu_ticks()
        except (OSError, ValueError) as error:
            print(f"steal shed: cannot read /proc/stat: {error}", flush=True)
            continue
        busy = current[0] - previous[0]
        steal = current[1] - previous[1]
        total = current[2] - previous[2]
        previous = current
        now = time.monotonic()
        usage = read_container_usage()
        containers = container_cpu_sample(previous_usage, usage, now - previous_at, names)
        previous_usage, previous_at = usage, now
        if total <= 0 or steal < 0:
            continue
        instant_pct = round(100 * steal / total)
        window.add(steal, total)
        # The policy sees the window share; the instantaneous sample stays in the log.
        pct = window.pct()
        busy_pct = round(100 * busy / total)
        if containers:
            ring.append({"at": int(time.time()), "busyPct": busy_pct, "stealPct": instant_pct,
                         "containers": dict(containers[:6])})
            if cpu_file:
                try:
                    write_container_cpu(cpu_file, ring)
                except OSError as error:
                    print(f"steal shed: cannot write {cpu_file}: {error}", flush=True)
                    cpu_file = None
        if busy_pct >= CONTAINER_CPU_BUSY_PCT or instant_pct >= shed.enter_pct:
            top = ", ".join(f"{name} {vcpus:g}" for name, vcpus in containers[:5])
            print(
                f"host cpu busy {busy_pct}% (steal {instant_pct}%), "
                f"scheduler-charged vCPUs: {top or 'unmeasured'}",
                flush=True,
            )
        event = shed.observe(now, pct, window.pct(LATEST_SAMPLES))
        if pct >= shed.enter_pct and event is None:
            # Evidence for bursts that did not (or not yet) switch: prod 12-19
            # 02:00-02:01 S1 had 35-91% steal in short spikes and no shed.
            high = sum(1 for value in shed.recent if value >= shed.enter_pct)
            print(
                f"steal sample {pct}% (window; instant {instant_pct}%): {high} of the last "
                f"{len(shed.recent)} windows >= "
                f"{shed.enter_pct:g}% (shedding={str(shed.shedding).lower()})",
                flush=True,
            )
        if event == "on":
            tmp = f"{marker}.tmp"
            with open(tmp, "w", encoding="utf-8") as handle:
                handle.write(f"{int(time.time())} steal {pct}%\n")
            os.replace(tmp, marker)
            high = sum(1 for value in shed.recent if value >= shed.enter_pct)
            print(
                f"steal shed ON: {node} edge asks DNS to drop its address; host CPU steal "
                f">= {shed.enter_pct:g}% in {high} of {len(shed.recent)} samples (last {pct}%); "
                f"vendor={vendor}",
                flush=True,
            )
        elif event == "off":
            try:
                os.remove(marker)
            except FileNotFoundError:
                pass
            print(
                f"steal shed OFF: {node} cleared its DNS withdrawal request; host CPU steal below "
                f"{shed.exit_pct:g}% for {shed.exit_quiet_s:g}s (last {pct}%); vendor={vendor}",
                flush=True,
            )
        elif shed.shedding and not os.path.exists(marker):
            # Someone removed the marker by hand: follow the operator.
            shed.shedding = False
            shed.recent.clear()
            print(f"steal shed OFF: {node} marker removed by an operator; vendor={vendor}", flush=True)


if __name__ == "__main__":
    sys.exit(main())
