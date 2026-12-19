#!/usr/bin/env python3
"""Offline test of steal-shed.py's hysteresis: python3 ha/edge-lb/test-steal-shed.py"""
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("steal_shed", Path(__file__).parent / "steal-shed.py")
shed_mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(shed_mod)


def policy(**kw):
    args = dict(enter_pct=30, enter_window=12, enter_count=8, exit_pct=15, exit_quiet_s=900, min_shed_s=900)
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
        events = self.feed(shed, 0, [70] * 120 + [5] * 400)
        self.assertEqual(events[0], (35, "on"))
        # Last high sample at 595 s; back after 900 s below 15 %.
        self.assertEqual(events[1][1], "off")
        self.assertEqual(events[1][0], 600 + 895)
        self.assertEqual(len(events), 2)

    def test_pulses_while_shed_keep_it_shed(self):
        shed = policy()
        events = self.feed(shed, 0, [70] * 12)
        self.assertEqual(events, [(35, "on")])
        # Bursts every 5 minutes reset the quiet timer: no flapping back in.
        pattern = [40] * 3 + [5] * 57
        self.assertEqual(self.feed(shed, 60, pattern * 12), [])
        self.assertTrue(shed.shedding)

    def test_minimum_shed_time(self):
        shed = policy(exit_quiet_s=60, min_shed_s=900)
        events = self.feed(shed, 0, [70] * 8 + [0] * 200)
        self.assertEqual(events[0], (35, "on"))
        self.assertEqual(events[1], (935, "off"))

    def test_restart_while_shed_waits_a_full_quiet_period(self):
        shed = policy(shedding=True, since=0, now=10_000)
        self.assertEqual(self.feed(shed, 10_005, [0] * 179), [])
        self.assertEqual(shed.observe(10_005 + 179 * 5, 0), "off")

    def test_steal_ticks_parse(self):
        import tempfile
        with tempfile.NamedTemporaryFile("w", delete=False) as handle:
            handle.write("cpu  100 0 50 800 10 0 5 35 7 0\ncpu0 1 2 3 4 5 6 7 8 9 0\n")
        self.assertEqual(shed_mod.read_steal_ticks(handle.name), (35, 1000))


if __name__ == "__main__":
    unittest.main()
