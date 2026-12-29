import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  metric: {
    balance: "Guthaben",
    threshold: "Grenzwert",
    elapsed: "Vergangene Stunden",
    runway: "Geschätzte verbleibende Stunden",
    spend: "Ausgaben",
    cost: "Anbieterkosten",
    charged: "Kundenumsatz",
    billed: "Abgerechnete Credits",
    count: "Checkouts ohne Zahlung",
    rate: "Quote",
    average: "Letzter Tagesdurchschnitt",
    disputes: "Zahlungsanfechtungen",
    refunds: "Rückerstattungen",
    cancellations: "Bezahlte Abos beendet",
    cap: "Ausgabenlimit",
    margin: "Nettomarge",
    ledger: "Kosten laut Buchung",
    unexplained: "Ungeklärte Differenz",
    unavailable: "Das Anbieterguthaben konnte nicht abgerufen werden.",
    emptyHosts:
      "{{provider}} hat bei seinen eigenen Hostern kein Guthaben mehr: {{hosts}}. Preis für Eingabe und Ausgabe je 1 Mio. Token jetzt: {{prices}}. Unser Guthaben ist in Ordnung, schreib {{provider}} an.",
    exhausted:
      "Der Anbieter lehnt Aufrufe ab, weil das Kontingent aufgebraucht ist.",
    topUp:
      "Prüfe Guthaben und API-Schlüssellimit. Lade bei Bedarf auf oder erhöhe das Schlüssellimit.",
  },
  action: "Was jetzt zu tun ist",
  buyers: "Käufer",
  paid: "Bezahlte Checkouts",
  declined: "Bankablehnungen",
  sincePaid: "Stunden seit der letzten Zahlung",
  margins: "Prüfe Preise und Anbietergebühren bei den größten Kostentreibern.",
  spend:
    "Vergleiche den jüngsten Anbieterverbrauch mit den erfassten Buchungen.",
  refunds: "Prüfe die Erstattungsgründe auf Gemeinsamkeiten.",
  disputes: "Öffne die strittigen Zahlungen und prüfe die Antwortfristen.",
  cancellations:
    "Prüfe, warum bezahlte Abos endeten, etwa durch fehlgeschlagene Verlängerungen oder abgelaufene Vorauszahlungen.",
  billing: "Gleiche die Anbieterrechnung mit den Verbrauchsbuchungen ab.",
  checkout: "Prüfe den Karten-Checkout und die Zahlungs-Webhooks.",
  checkoutDeclined:
    "Prüfe, was die abgebrochenen Checkouts gemeinsam haben. Einige Versuche erreichten die Bank.",
};
