#!/usr/bin/env python3
from contextlib import closing
import importlib.util
import gzip
import json
from pathlib import Path
import sqlite3
import tempfile
import unittest
from unittest.mock import patch


def load(name):
    spec = importlib.util.spec_from_file_location(
        name, Path(__file__).with_name(name + ".py")
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


edge = load("edge-503-report")
host = load("host-evidence")


class Evidence(unittest.TestCase):
    def test_exports_failure_lines_across_deploys_without_repeating_live_evidence(self):
        day = "2026-01-03"
        line = f"{day}T08:00:00Z ERROR original"
        recovered = f"{day}T09:00:00Z WARN recovered"
        with tempfile.TemporaryDirectory() as tmp, closing(
            sqlite3.connect(":memory:")
        ) as db:
            archive = Path(tmp, "logs")
            archive.mkdir()
            db.execute("CREATE TABLE lines(day TEXT,source TEXT,line TEXT)")
            db.execute("INSERT INTO lines VALUES(?,?,?)", (day, "app", line))
            with gzip.open(archive / "app-20260104-010000.log.gz", "wt") as file:
                print(
                    line,
                    recovered,
                    f"{day}T09:00:01Z INFO healthy",
                    "2026-01-04T00:00:00Z ERROR next day",
                    sep="\n",
                    file=file,
                )
            self.assertEqual(
                list(
                    host.export_rotated(
                        db, {"HA_APP_CONTAINER": "app", "HA_APP_DIR": tmp}, day
                    )
                ),
                [{"source": "app", "line": recovered}],
            )

    def test_delivery_on_peer_when_local_is_down(self):
        calls = []

        def req(cfg, peer, path, *args):
            calls.append(peer)
            return (200 if peer else 503), {}

        with patch.object(edge, "request", req):
            self.assertTrue(
                edge.deliver(
                    {"domain": "example.test", "peer": "192.0.2.1"},
                    {},
                    {"local": "cookie", "peer": "cookie"},
                    set(),
                )
            )
        self.assertEqual(calls, [False, True])

    def test_overflow_survives_restart_and_alerts_once(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "queue.db"
            cfg = {"node": "s1", "mailer": "/bin/true"}
            with closing(sqlite3.connect(path)) as db, db:
                edge.spool(db)
                edge.store_reports(db, [{"occurrence": i} for i in range(203)])
            with closing(sqlite3.connect(path)) as db, db, patch.object(
                edge, "deliver", return_value=False
            ), patch.object(edge.subprocess, "run") as alert:
                alert.return_value.returncode = 0
                self.assertEqual(edge.drain(db, cfg), (0, 203))
                self.assertEqual(edge.drain(db, cfg), (0, 203))
                self.assertEqual(alert.call_count, 1)
            sent = []
            with closing(sqlite3.connect(path)) as db, db, patch.object(
                edge,
                "deliver",
                side_effect=lambda c, r, *a: sent.append(r["occurrence"]) or True,
            ):
                self.assertEqual(edge.drain(db, cfg), (200, 3))
                self.assertEqual(edge.drain(db, cfg), (3, 0))
            self.assertEqual(sent, list(range(203)))

    def test_container_events_and_replacements(self):
        ok = {"status": "running", "id": "a", "restarts": 0}
        self.assertFalse(host.changed(None, ok))
        self.assertFalse(host.changed(ok, ok.copy()))
        self.assertTrue(host.changed(ok, {**ok, "restarts": 1}))
        self.assertTrue(host.changed(ok, {**ok, "id": "b"}))
        self.assertTrue(host.changed(None, {"status": "missing"}))


if __name__ == "__main__":
    unittest.main()
