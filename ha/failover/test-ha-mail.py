#!/usr/bin/env python3
"""Verify the standalone HA MIME envelope without sending mail."""

from email.message import EmailMessage
from pathlib import Path
import re
from runpy import run_path
from tempfile import TemporaryDirectory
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
            for event in mail["EVENT_COPY"].keys() - {"details", "daily"} - mail["SITE_EVENTS"]:
                with self.subTest(locale=locale, event=event):
                    subject, body = mail["render_event"](event, "Fixture <queue>", locale)
                    url = mail["EVENT_RUNBOOKS"].get(event, mail["FAILOVER_RUNBOOK"])
                    html = mail["render_operator_html"](body, locale)
                    self.assertTrue(subject.startswith("[unbottled HA]"))
                    self.assertLess(body.index(url), body.index("Fixture"))
                    self.assertLess(html.index(f'href="{url}"'), html.index("Fixture"))
                    self.assertIn("Fixture &lt;queue&gt;", html)

    def test_a_website_is_named_in_the_subject(self):
        subject, body = mail["render_event"]("site-down", "Shop page\nhttps://shop.test", "de-DE")
        self.assertEqual(subject, "[unbottled HA] Shop page: antwortet nicht. Besucher landen auf der Ausweichadresse")
        self.assertIn("https://shop.test", body)

    def test_runbook_links_open_an_existing_heading(self):
        guides = Path(__file__).resolve().parents[1]
        for url in {mail["FAILOVER_RUNBOOK"], *mail["EVENT_RUNBOOKS"].values()}:
            with self.subTest(url=url):
                path, _, anchor = url.removeprefix(mail["RUNBOOK_ROOT"]).partition("#")
                titles = re.findall(r"^#+ (.+)$", (guides / path).read_text(), re.M)
                slugs = [re.sub(r"[^\w\- ]", "", title.lower()).replace(" ", "-") for title in titles]
                self.assertIn(anchor, ["", *slugs])

    def test_open_incident_says_what_follows_without_action_in_every_language(self):
        for index, language in enumerate(mail["LANGUAGES"]):
            for event, texts in mail["IF_NOTHING"].items():
                with self.subTest(language=language, event=event):
                    _, body = mail["render_event"](event, "Fixture", f"{language}-GLOBAL")
                    self.assertEqual(len(texts), len(mail["LANGUAGES"]))
                    self.assertIn(texts[index], body)
                    self.assertIn(mail["EVENT_ACTIONS"][event][index], body)
        _, body = mail["render_event"]("unreachable", "Fixture", "en-GLOBAL")
        self.assertLess(body.index("$ ha-failover hold"), body.index("$ ha-failover unhold"))

    def test_mails_of_one_incident_share_a_thread_that_recovery_ends(self):
        with TemporaryDirectory() as folder:
            thread = mail["thread_of"]
            self.assertIsNone(thread("wg-switch", "<1@test>", folder))
            self.assertEqual(thread("wg-switch", "<2@test>", folder), "<1@test>")
            self.assertEqual(thread("wg-ok", "<3@test>", folder), "<1@test>")
            self.assertIsNone(thread("wg-switch", "<4@test>", folder))
            self.assertIsNone(thread("promoted", "<5@test>", folder))
        self.assertIsNone(thread("wg-switch", "<6@test>", folder))


if __name__ == "__main__":
    unittest.main()
