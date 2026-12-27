#!/usr/bin/env python3
"""Verify alert routing from synthetic localized subjects."""
from pathlib import Path
from runpy import run_path
import unittest

classify = run_path(str(Path(__file__).with_name("operator-mail-subject.py")))["classify"]


class OperatorMailSubjectTest(unittest.TestCase):
    def test_operator_tags_survive_localization_and_forwarding(self):
        for subject, category in (
            ("[unbottled HA] Postfix-Warteschlange über dem Grenzwert", "ha"),
            ("WG: [unbottled HA DRILL] Ensayo", "ha"),
            ("[finance] Solde fournisseur faible", "finance"),
            ("[unbottled] Movimentação de créditos", "unbottled"),
            ("[unbottled payments] Podwójna płatność", "payment-anomaly"),
            ("[risk review] [issuer-flag] कार्ड जारीकर्ता की चेतावनी", "issuer-flag"),
            ("[risk review] [clear-score] Keputusan pengembalian dana", "clear-score"),
            ("[risk review] Paiement signalé", "risk-review"),
            ("ODP: [#T-24] Dalsze informacje", "ticket"),
            ("[risk] Recarga", "risk"),
            ("Backup help for my account", None),
            ("Question about [finance] notices", None),
        ):
            with self.subTest(subject=subject):
                self.assertEqual(classify(subject), category)


if __name__ == "__main__":
    unittest.main()
