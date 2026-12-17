import importlib.util
import json
from pathlib import Path
import unittest


SPEC = importlib.util.spec_from_file_location(
    "postfix_over_quota", Path(__file__).with_name("postfix-over-quota.py")
)
QUOTA = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(QUOTA)


class PostfixQuotaExpiryTest(unittest.TestCase):
    def test_selects_only_old_quota_deferrals_for_the_configured_sender(self):
        now = 1_800_000_000
        recipient = {
            "address": "recipient@example.test",
            "delay_reason": "host mx.example.test[192.0.2.1] said: 452-4.2.2 Mailbox full",
        }
        original = {
            "queue_name": "deferred",
            "arrival_time": now - 24 * 3600,
            "sender": "platform@example.test",
            "recipients": [recipient],
        }
        rows = [
            {**original, "queue_id": "Quota"},
            {**original, "queue_id": "Young", "arrival_time": now - 24 * 3600 + 1},
            {**original, "queue_id": "Active", "queue_name": "active"},
            {**original, "queue_id": "Forced", "forced_expire": True},
            {**original, "queue_id": "OtherSender", "sender": "other@example.test"},
            {**original, "queue_id": "Multiple", "recipients": [recipient, recipient]},
            {
                **original,
                "queue_id": "Unrelated",
                "recipients": [
                    {
                        **recipient,
                        "delay_reason": "host mx.example.test said: 450 4.7.1 See note mentioning 452 4.2.2",
                    }
                ],
            },
            {**original, "queue_id": "Repeated"},
            {**original, "queue_id": "Repeated"},
        ]
        snapshot = "\n".join(map(json.dumps, rows))
        self.assertEqual(
            QUOTA.quota_candidates(snapshot, original["sender"], now),
            {"Quota": (original["arrival_time"], recipient["address"])},
        )

    def test_rejects_postsuper_keyword_in_queue_id(self):
        snapshot = json.dumps(
            {"queue_id": "ALL", "arrival_time": 1, "recipients": []}
        )
        with self.assertRaises(ValueError):
            QUOTA.quota_candidates(snapshot, "platform@example.test", 1_800_000_000)


if __name__ == "__main__":
    unittest.main()
