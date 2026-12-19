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

    def observe(self, now, pct):
        """Record one sample; return "on", "off" or None."""
        self.recent.append(pct)
        if pct >= self.exit_pct:
            self.last_high = now
        if not self.shedding:
            high = sum(1 for value in self.recent if value >= self.enter_pct)
            if high >= self.enter_count:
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
    shed = Shed(
        enter_pct=float(env.get("HA_SHED_ENTER_PCT", "30")),
        enter_window=int(env.get("HA_SHED_ENTER_WINDOW", "12")),
        enter_count=int(env.get("HA_SHED_ENTER_COUNT", "8")),
        exit_pct=float(env.get("HA_SHED_EXIT_PCT", "15")),
        exit_quiet_s=float(env.get("HA_SHED_EXIT_QUIET_S", "900")),
        min_shed_s=float(env.get("HA_SHED_MIN_S", "900")),
        shedding=shedding,
        now=now,
    )
    print(
        f"steal shed started: node={node} shedding={str(shedding).lower()} vendor={vendor}",
        flush=True,
    )
    previous = read_steal_ticks()
    while True:
        time.sleep(sample_s)
        try:
            current = read_steal_ticks()
        except (OSError, ValueError) as error:
            print(f"steal shed: cannot read /proc/stat: {error}", flush=True)
            continue
        steal = current[0] - previous[0]
        total = current[1] - previous[1]
        previous = current
        if total <= 0 or steal < 0:
            continue
        pct = round(100 * steal / total)
        now = time.monotonic()
        event = shed.observe(now, pct)
        if pct >= shed.enter_pct and event is None:
            # Evidence for bursts that did not (or not yet) switch: prod 12-19
            # 02:00-02:01 S1 had 35-91% steal in short spikes and no shed.
            high = sum(1 for value in shed.recent if value >= shed.enter_pct)
            print(
                f"steal sample {pct}%: {high} of the last {len(shed.recent)} samples >= "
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
                f"steal shed OFF: {node} edge back in DNS; host CPU steal below "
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
