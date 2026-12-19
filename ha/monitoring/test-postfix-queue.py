import json
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest


SCRIPT = Path(__file__).with_name("postfix-queue.py")


class PostfixQueueTest(unittest.TestCase):
    def check_queue(self, *rows):
        with tempfile.TemporaryDirectory() as directory:
            snapshot = Path(directory) / "queue.jsonl"
            snapshot.write_text("\n".join(json.dumps(row) for row in rows))
            return subprocess.run(
                [sys.executable, SCRIPT, "--threshold", "2", "--", "cat", snapshot],
                capture_output=True,
                text=True,
            )

    def test_old_retries_and_held_messages_do_not_trip_threshold(self):
        now = int(time.time())
        old = [
            {"queue_name": "deferred", "queue_id": str(i), "arrival_time": now - 86400}
            for i in range(31)
        ]
        young = {"queue_name": "deferred", "queue_id": "young", "arrival_time": now - 10}
        held = {**young, "queue_id": "held", "queue_name": "hold"}
        result = self.check_queue(*old, young, young, held)
        self.assertEqual(result.returncode, 0)
        self.assertIn("1 deferred messages younger than 6h", result.stdout)
        self.assertIn("32 deferred total", result.stdout)

    def test_new_deferrals_alert_at_threshold(self):
        young = {
            "queue_name": "deferred", "queue_id": "A", "arrival_time": int(time.time())
        }
        result = self.check_queue(young, {**young, "queue_id": "B"})
        self.assertEqual(result.returncode, 2)
        self.assertIn("CRITICAL: 2 deferred messages", result.stdout)

    def run_args(self, args, *rows):
        with tempfile.TemporaryDirectory() as directory:
            snapshot = Path(directory) / "queue.jsonl"
            snapshot.write_text("\n".join(json.dumps(row) for row in rows))
            return subprocess.run(
                [sys.executable, SCRIPT, *args, "--", "cat", snapshot],
                capture_output=True,
                text=True,
            )

    def test_relay_alerts_on_an_old_deferral_but_not_on_greylisting(self):
        now = int(time.time())
        limits = ["--max-total", "30", "--max-deferred-age-minutes", "60"]
        grey = {"queue_name": "deferred", "queue_id": "G", "arrival_time": now - 300}
        result = self.run_args(limits, grey)
        self.assertEqual(result.returncode, 0)
        self.assertIn("oldest deferred 5 min (limit 60 min)", result.stdout)
        stuck = {**grey, "queue_id": "S", "arrival_time": now - 3700}
        result = self.run_args(limits, grey, stuck)
        self.assertEqual(result.returncode, 2)
        self.assertIn("CRITICAL", result.stdout)
        self.assertIn("oldest deferred 61 min", result.stdout)

    def test_relay_alerts_on_queue_size_in_any_queue(self):
        now = int(time.time())
        rows = [
            {"queue_name": "active", "queue_id": f"A{i}", "arrival_time": now}
            for i in range(30)
        ]
        result = self.run_args(["--max-total", "30"], *rows)
        self.assertEqual(result.returncode, 2)
        self.assertIn("30 queued (limit 30)", result.stdout)
        self.assertEqual(self.run_args(["--max-total", "31"], *rows).returncode, 0)

    def test_empty_relay_queue_is_ok(self):
        result = self.run_args(["--max-deferred-age-minutes", "60"])
        self.assertEqual(result.returncode, 0)
        self.assertIn("oldest deferred none", result.stdout)

    def test_invalid_queue_record_is_unknown(self):
        self.assertEqual(self.check_queue({"queue_name": "deferred"}).returncode, 3)

    def test_failed_queue_command_is_unknown(self):
        result = subprocess.run(
            [sys.executable, SCRIPT, "--", "false"], capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 3)


if __name__ == "__main__":
    unittest.main()
