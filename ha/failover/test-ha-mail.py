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
        self.assertIn("Check the failing route on each edge.", body)

    def test_runbook_is_clickable_before_diagnostics_in_every_language(self):
        for language in mail["LANGUAGES"]:
            locale = f"{language}-GLOBAL"
            for event in mail["EVENT_COPY"].keys() - {"details", "daily"}:
                with self.subTest(locale=locale, event=event):
                    subject, body = mail["render_event"](event, "Fixture <queue>", locale)
                    url = mail["EVENT_RUNBOOKS"].get(event, mail["FAILOVER_RUNBOOK"])
                    html = mail["render_operator_html"](body, locale)
                    self.assertTrue(subject.startswith("[unbottled HA]"))
                    self.assertLess(body.index(url), body.index("Fixture"))
                    self.assertLess(html.index(f'href="{url}"'), html.index("Fixture"))
                    self.assertIn("Fixture &lt;queue&gt;", html)


if __name__ == "__main__":
    unittest.main()
