#!/usr/bin/env python3
"""Offline test of steal-shed.py's hysteresis: python3 ha/edge-lb/test-steal-shed.py"""
import importlib.util
import io
from contextlib import redirect_stdout
from pathlib import Path
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("steal_shed", Path(__file__).parent / "steal-shed.py")
shed_mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(shed_mod)


def policy(**kw):
    args = dict(enter_pct=30, enter_window=12, enter_count=8, exit_pct=30, exit_quiet_s=600, min_shed_s=900)
    args.update(kw)
    return shed_mod.Shed(**args)


class StealShed(unittest.TestCase):
    def feed(self, shed, start, values, step=5):
        events = []
        for i, pct in enumerate(values):
            event = shed.observe(start + i * step, pct)
            if event:
                events.append((start + i * step, event))
        return events

    def test_short_pulse_bursts_do_not_shed(self):
        shed = policy()
        # A 25 s burst every 5 minutes (5 of 12 samples high) never enters.
        pattern = [70] * 5 + [5] * 55
        self.assertEqual(self.feed(shed, 0, pattern * 6), [])

    def test_sustained_burst_sheds_and_returns_after_quiet_period(self):
        shed = policy()
        # Midnight: 10 minutes at 66-77 % steal, then quiet.
        events = self.feed(shed, 0, [70] * 120 + [29] * 400)
        self.assertEqual(events[0], (35, "on"))
        # Last high sample at 595 s; back after 600 s below 30 %.
        self.assertEqual(events[1][1], "off")
        self.assertEqual(events[1][0], 600 + 595)
        self.assertEqual(len(events), 2)

    def test_pulses_while_shed_keep_it_shed(self):
        shed = policy()
        events = self.feed(shed, 0, [70] * 12)
        self.assertEqual(events, [(35, "on")])
        # Bursts every 5 minutes reset the quiet timer: no flapping back in.
        pattern = [40] * 3 + [5] * 57
        self.assertEqual(self.feed(shed, 60, pattern * 12), [])
        self.assertTrue(shed.shedding)

    def test_one_sample_at_thirty_resets_rejoin_clock(self):
        shed = policy(shedding=True, since=0, now=900)
        self.assertEqual(self.feed(shed, 905, [29] * 119), [])
        self.assertIsNone(shed.observe(1500, 30))
        self.assertEqual(self.feed(shed, 1505, [29] * 119), [])
        self.assertEqual(shed.observe(2100, 29), "off")

    def test_minimum_shed_time(self):
        shed = policy(exit_quiet_s=60, min_shed_s=900)
        events = self.feed(shed, 0, [70] * 8 + [0] * 200)
        self.assertEqual(events[0], (35, "on"))
        self.assertEqual(events[1], (935, "off"))

    def test_restart_while_shed_waits_a_full_quiet_period(self):
        shed = policy(shedding=True, since=0, now=10_000)
        self.assertEqual(self.feed(shed, 10_005, [0] * 119), [])
        self.assertEqual(shed.observe(10_005 + 119 * 5, 0), "off")

    def test_steal_ticks_parse(self):
        import tempfile
        with tempfile.NamedTemporaryFile("w", delete=False) as handle:
            handle.write("cpu  100 0 50 800 10 0 5 35 7 0\ncpu0 1 2 3 4 5 6 7 8 9 0\n")
        self.assertEqual(shed_mod.read_steal_ticks(handle.name), (35, 1000))

    def test_cpu_ticks_split_busy_from_idle_iowait_and_steal(self):
        import tempfile
        with tempfile.NamedTemporaryFile("w", delete=False) as handle:
            handle.write("cpu  100 0 50 800 10 0 5 35 7 0\n")
        # busy = user + nice + system + irq + softirq; idle 800, iowait 10, steal 35 excluded
        self.assertEqual(shed_mod.read_cpu_ticks(handle.name), (155, 35, 1000))

    def test_high_steal_retains_workload_when_guest_busy_is_low(self):
        output = io.StringIO()
        with (
            patch.object(shed_mod, "read_env", return_value={
                "HA_NODE": "test", "HA_CADDY_DRAIN_DIR": "/unused",
            }),
            patch.object(shed_mod, "read_cpu_ticks", side_effect=[
                (0, 0, 0), (25, 65, 100), (55, 75, 200),
            ]),
            patch.object(shed_mod, "read_container_usage", side_effect=[
                {"app": 0}, {"app": 5_000_000}, {"app": 10_000_000},
            ]),
            patch.object(shed_mod.time, "monotonic", side_effect=[0, 0, 5, 10]),
            patch.object(shed_mod.time, "sleep", side_effect=[None, None, KeyboardInterrupt]),
            redirect_stdout(output),
            self.assertRaises(KeyboardInterrupt),
        ):
            shed_mod.main()
        self.assertIn(
            "host cpu busy 25% (steal 65%), scheduler-charged vCPUs: app 1",
            output.getvalue(),
        )
        self.assertNotIn("host cpu busy 30%", output.getvalue())

    def test_container_cpu_names_who_held_the_cpus(self):
        import json
        import os
        import tempfile
        root = tempfile.mkdtemp()
        cgroup = os.path.join(root, "cgroup")
        docker = os.path.join(root, "containers")
        for cid, name, usec in (("aaa", "/prod-postgres", 3_000_000), ("bbb", "/next-vibe-app", 1_000_000)):
            os.makedirs(os.path.join(cgroup, f"docker-{cid}.scope"))
            with open(os.path.join(cgroup, f"docker-{cid}.scope", "cpu.stat"), "w") as handle:
                handle.write(f"usage_usec {usec}\nuser_usec 1\n")
            os.makedirs(os.path.join(docker, cid))
            with open(os.path.join(docker, cid, "config.v2.json"), "w") as handle:
                json.dump({"Name": name}, handle)
        usage = shed_mod.read_container_usage(os.path.join(cgroup, "docker-*.scope/cpu.stat"))
        self.assertEqual(usage, {"aaa": 3_000_000, "bbb": 1_000_000})
        names = {}
        sample = [
            (shed_mod.container_name(cid, names, docker), vcpus)
            for cid, vcpus in (("aaa", 0), ("bbb", 0))
        ]
        self.assertEqual([n for n, _ in sample], ["prod-postgres", "next-vibe-app"])
        later = {"aaa": 3_000_000 + 6_000_000, "bbb": 1_000_000 + 2_000_000, "new": 5}
        self.assertEqual(
            shed_mod.container_cpu_sample(usage, later, 5.0, names),
            [("prod-postgres", 1.2), ("next-vibe-app", 0.4)],
        )
        path = os.path.join(root, "host-cpu.json")
        shed_mod.write_container_cpu(path, [{"at": 1, "busyPct": 68, "stealPct": 7, "containers": {"prod-postgres": 1.2}}])
        with open(path) as handle:
            self.assertEqual(json.load(handle)["samples"][0]["containers"], {"prod-postgres": 1.2})


class StealWindowTest(unittest.TestCase):
    def run_policy(self, series, **kw):
        # series: per-5 s instantaneous steal pct; total jiffies fixed at 100 per sample.
        window = shed_mod.StealWindow(12)
        shed = policy(**kw)
        events = []
        for i, pct in enumerate(series):
            window.add(pct, 100)
            event = shed.observe(i * 5, window.pct(), window.pct(shed_mod.LATEST_SAMPLES))
            if event:
                events.append((i * 5, event))
        return events, shed

    def test_minute_boundary_spikes_never_shed_and_never_hold_a_shed(self):
        # Prod 2026-12-24: 10 s at 55 % at the start of every minute, 10 % otherwise
        # (minute mean 17 %). The old per-sample rule kept resetting the quiet clock.
        minute = [55] * 2 + [10] * 10
        events, shed = self.run_policy(minute * 120)
        self.assertEqual(events, [])
        events, shed = self.run_policy([70] * 60 + minute * 120)
        self.assertEqual([e for _, e in events], ["on", "off"])
        self.assertFalse(shed.shedding)

    def test_sustained_steal_still_sheds(self):
        events, _ = self.run_policy([70] * 120 + [5] * 400)
        self.assertEqual([e for _, e in events], ["on", "off"])
        self.assertLess(events[0][0], 120)

    def test_a_burst_that_is_over_does_not_shed(self):
        # Prod S1 2026-12-31 00:00:03 to 00:01:04, then the quiet rest of the hour. It shed at
        # 00:01:04 on the window share alone.
        burst = [51, 59, 60, 72, 57, 48, 42, 38, 22, 17, 16, 21, 34]
        events, _ = self.run_policy([10] * 12 + burst + [10] * 60)
        self.assertEqual(events, [])

    def test_a_burst_that_returns_sheds_at_once(self):
        burst = [51, 59, 60, 72, 57, 48, 42, 38, 22, 17, 16, 21, 34]
        events, _ = self.run_policy([10] * 12 + burst + [60] * 12)
        self.assertEqual([e for _, e in events], ["on"])
        self.assertLessEqual(events[0][0], (12 + len(burst) + 2) * 5)

    def test_window_weighs_by_total_jiffies(self):
        window = shed_mod.StealWindow(2)
        window.add(50, 100)
        window.add(0, 300)
        self.assertEqual(window.pct(), 12)
        self.assertEqual(window.pct(1), 0)


if __name__ == "__main__":
    unittest.main()
