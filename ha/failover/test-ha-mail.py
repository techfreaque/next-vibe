#!/usr/bin/env python3
"""Verify the standalone HA MIME envelope without sending mail."""

from email.message import EmailMessage
from pathlib import Path
from runpy import run_path
import unittest


mail = run_path(str(Path(__file__).with_name("ha-mail.py")))


class HostMailTest(unittest.TestCase):
    def test_recovery_keeps_text_and_adds_escaped_html_in_operator_locale(self):
        subject, body = mail["render_event"](
            "replication-ok", "Fixture <queue> & status", "de-DE"
        )
        message = EmailMessage()
        message["Subject"] = subject
        mail["set_operator_content"](message, body, "de-DE")

        self.assertEqual(message["Content-Language"], "de")
        self.assertEqual(message.get_content_type(), "multipart/alternative")
        plain = message.get_body(("plain",)).get_content()
        html = message.get_body(("html",)).get_content()
        self.assertIn("Kein Handlungsbedarf.", plain)
        self.assertIn("Fixture <queue> & status", plain)
        self.assertIn("Fixture &lt;queue&gt; &amp; status", html)
        self.assertIn('lang="de"', html)

    def test_active_failure_gives_an_action_under_the_original_subject_prefix(self):
        subject, body = mail["render_event"]("edge-failed", "Synthetic report", "en-GLOBAL")
        self.assertTrue(subject.startswith("[unbottled HA]"))
        self.assertIn("Review the diagnostics and check the affected service.", body)


if __name__ == "__main__":
    unittest.main()
