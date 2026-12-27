#!/usr/bin/env python3
from pathlib import Path
import datetime
import gzip
import importlib.util
import json
import os
import subprocess
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location(
    "workstation", Path(__file__).with_name("workstation.py")
)
workstation = importlib.util.module_from_spec(spec)
spec.loader.exec_module(workstation)


class Workstation(unittest.TestCase):
    def test_failed_ssh_export_leaves_its_cursor_and_collects_other_node(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            archive = root / "archives"
            today = datetime.datetime.now(datetime.UTC).date()
            yesterday = (today - datetime.timedelta(days=1)).isoformat()
            previous = (today - datetime.timedelta(days=2)).isoformat()
            config = {
                "directory": str(archive),
                "nodes": {"s1": "s1.example.test", "s2": "s2.example.test"},
                "ops_log": str(root / "ops"),
            }
            for node in config["nodes"]:
                (archive / node).mkdir(parents=True)
                (archive / node / "last-complete-day").write_text(previous)
            ssh = root / "ssh"
            ssh.write_text(
                '#!/bin/sh\n'
                'echo \'{"source":"edge","line":"failure"}\'\n'
                'if [ "$5" = s1.example.test ]; then\n'
                '  if [ "${TRUNCATE:-}" = yes ]; then printf \'{"line":\'; fi\n'
                '  exit 255\n'
                'fi\n'
            )
            ssh.chmod(0o700)

            with patch.dict(os.environ, PATH=tmp + ":" + os.environ["PATH"]):
                with self.assertRaisesRegex(
                    SystemExit, f"s1 archive export failed for {yesterday}"
                ):
                    workstation.pull(config)

            self.assertEqual((archive / "s1" / "last-complete-day").read_text(), previous)
            self.assertFalse((archive / "s1" / f"{yesterday}.jsonl.gz").exists())
            self.assertEqual((archive / "s2" / "last-complete-day").read_text(), yesterday)
            with gzip.open(archive / "s2" / f"{yesterday}.jsonl.gz", "rt") as file:
                self.assertEqual(json.load(file), {"source": "edge", "line": "failure"})
            self.assertIn(f"s2 {yesterday}=1", (root / "ops").read_text())

            # A severed stream can end partway through a JSON record. Retry
            # the same two dates and verify the healthy peer still finishes.
            (archive / "s2" / "last-complete-day").write_text(previous)
            with patch.dict(os.environ, PATH=tmp + ":" + os.environ["PATH"], TRUNCATE="yes"):
                with self.assertRaisesRegex(SystemExit, "invalid archive record"):
                    workstation.pull(config)
            self.assertEqual((archive / "s1" / "last-complete-day").read_text(), previous)
            self.assertFalse((archive / "s1" / f"{yesterday}.jsonl.gz").exists())
            self.assertEqual((archive / "s2" / "last-complete-day").read_text(), yesterday)

    def test_partial_transfer_retries_and_mail_stays_on_configured_recipients(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            yesterday = datetime.datetime.now(datetime.UTC).date() - datetime.timedelta(
                days=1
            )
            config = {
                "directory": str(root / "archives"),
                "nodes": {"edge": "example.test"},
                "ops_log": str(root / "ops"),
                "recipients": ["ops@example.test", "backup@example.test"],
                "units": ["nightly.service"],
                "mailer": str(root / "mailer.py"),
            }
            ssh = root / "ssh"
            ssh.write_text(
                '#!/bin/sh\necho \'{"source":"edge","line":"failure"}\'\nexit "${EXIT:-0}"\n'
            )
            ssh.chmod(0o700)
            with patch.dict(os.environ, PATH=tmp + ":" + os.environ["PATH"], EXIT="1"):
                with self.assertRaises(SystemExit):
                    workstation.pull(config)
                self.assertFalse((root / "archives/edge/last-complete-day").exists())
            with patch.dict(os.environ, PATH=tmp + ":" + os.environ["PATH"], EXIT="0"):
                workstation.pull(config)
                workstation.pull(config)
            file = root / "archives/edge" / (yesterday.isoformat() + ".jsonl.gz")
            with gzip.open(file, "rt") as f:
                self.assertEqual(len(f.readlines()), 1)
            with patch.dict(os.environ, VIBE_CLI_LOCALE="de-DE"), patch.object(
                subprocess,
                "check_output",
                return_value="Result=exit-code\nExecMainStatus=1\n",
            ), patch.object(subprocess, "run") as send:
                workstation.failure(config, "nightly.service")
                cmd = send.call_args.args[0]
                self.assertIn("Timer auf dem Arbeitsplatzrechner fehlgeschlagen", cmd[2])
                self.assertIn("nightly.service", cmd[2])
                self.assertEqual(
                    cmd[-4:],
                    ["--to", "ops@example.test", "--to", "backup@example.test"],
                )
            self.assertIn("nightly.service failed", (root / "ops").read_text())


if __name__ == "__main__":
    unittest.main()
