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
            with patch.object(
                subprocess,
                "check_output",
                return_value="Result=exit-code\nExecMainStatus=1\n",
            ), patch.object(subprocess, "run") as send:
                workstation.failure(config, "nightly.service")
                cmd = send.call_args.args[0]
                self.assertEqual(
                    cmd[-4:],
                    ["--to", "ops@example.test", "--to", "backup@example.test"],
                )
            self.assertIn("nightly.service failed", (root / "ops").read_text())


if __name__ == "__main__":
    unittest.main()
