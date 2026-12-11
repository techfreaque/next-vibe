import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Anlagevermögen",
    lifecycle: "Lebenszyklus-Buchungen",
  },
  eventType: {
    ACQUISITION_POST: "Zugangsbuchung",
    TECHNICAL_IMPROVEMENT: "Technische Aufwertung",
    DISPOSAL_SALE: "Abgang durch Verkauf",
    DISPOSAL_SCRAP: "Abgang durch Verschrottung",
    LOW_VALUE_EXPENSE: "Sofortaufwand GWG",
  },
  lineSide: {
    DEBIT: "Soll",
    CREDIT: "Haben",
  },
  lineRole: {
    ASSET: "Anlagekonto",
    CLEARING: "Verrechnung / Verbindlichkeiten",
    ACCUMULATED_DEPRECIATION: "Kumulierte Abschreibungen",
    RECEIVABLE_OR_CLEARING: "Forderung / Verrechnung",
    DISPOSAL_GAIN: "Abgangsgewinn",
    DISPOSAL_LOSS: "Abgangsverlust",
  },
  fields: {
    companyId: "Unternehmen",
    assetId: "Anlagegut",
    eventType: "Lebenszyklus-Ereignis",
    eventDate: "Ereignisdatum",
    currency: "Währung",
    amountCents: "Bruttobetrag (Cent)",
    accumulatedDepreciationCents: "Kumulierte Abschreibung (Cent)",
    proceedsCents: "Verkaufserlös (Cent)",
    netBookValueCents: "Restbuchwert",
    gainOrLossCents: "Gewinn / Verlust",
    assetAccountId: "Anlagekonto",
    clearingAccountId: "Zugangs- / Verrechnungskonto",
    accumulatedDepAccountId: "Abschreibungssammelkonto",
    receivableOrClearingAccountId: "Forderungs- / Verrechnungskonto",
    disposalGainAccountId: "Konto Abgangsgewinn",
    disposalLossAccountId: "Konto Abgangsverlust",
    notes: "Hinweise",
    idempotencyKey: "Idempotenzschlüssel",
    journalEntry: "Buchungsbeleg",
    total: "Ereignisse gesamt",
    events: "Lebenszyklus-Ereignisse",
    idempotentReplay: "Idempotente Wiederholung",
  },
  placeholders: {
    notes: "Optionale Referenz, Rechnung oder Abgangsprotokoll",
    idempotencyKey: "Eindeutiger Buchungsschlüssel (z. B. asset-acq-2026-001)",
    selectAccount: "Buchungskonto wählen",
    selectAsset: "Anlagegut wählen",
  },
  list: {
    title: "Anlagen-Lebenszyklus-Buchungen",
    titleShort: "Lebenszyklus",
    description:
      "Gebuchte Zugänge, technische Aufwertungen und Abgänge mit verknüpften Hauptbuchbelegen prüfen.",
    success: "Lebenszyklus-Ereignisse geladen",
    back: "Zurück",
    postAction: "Ereignis buchen",
    taxPlanAction: "Steuerlicher Abschreibungsplan",
    allEvents: "Alle Ereignisarten",
    emptyTitle: "Noch keine Lebenszyklus-Buchungen",
    emptyDescription:
      "Buchen Sie einen Zugang, eine technische Aufwertung, einen Verkauf oder eine Verschrottung.",
    metrics: {
      totalEvents: "Gebuchte Ereignisse",
      capitalizedTotal: "Aktivierte Zugänge",
      disposalNetGainLoss: "Netto-Abgangsergebnis",
    },
    columns: {
      eventDate: "Datum",
      asset: "Anlagegut",
      eventType: "Ereignis",
      amount: "Bruttobetrag",
      nbv: "Restbuchwert",
      gainLoss: "Gewinn / Verlust",
      journalEntry: "Buchungsbeleg",
    },
  },
  post: {
    title: "Anlagen-Lebenszyklus-Ereignis buchen",
    titleShort: "Ereignis buchen",
    description:
      "Atomaren, ausgeglichenen Hauptbuchbeleg für Zugang, technische Aufwertung, Verkauf oder Verschrottung buchen.",
    success: "Lebenszyklus-Ereignis gebucht",
    submitAction: "Im Hauptbuch buchen",
    viewListAction: "Lebenszyklus-Buchungen anzeigen",
    previewTitle: "Vorschau der ausgeglichenen Buchung",
    receiptTitle: "Buchungsbeleg",
    replayNotice:
      "Idempotente Wiederholung: Der bereits gebuchte Vorgang und Beleg werden zurückgegeben.",
    totalDebit: "Summe Soll",
    totalCredit: "Summe Haben",
    columns: {
      role: "Position",
      account: "Konto",
      side: "Seite",
      amount: "Betrag",
    },
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Bitte prüfen Sie Konten, Beträge und Ereignisparameter.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melden Sie sich an, um Anlagen-Lebenszyklus-Buchungen zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Für Lebenszyklus-Buchungen ist die Rolle Buchhalter erforderlich.",
    },
    notFound: {
      title: "Anlagegut nicht gefunden",
      description:
        "Das gewählte Anlagegut wurde in diesem Unternehmen nicht gefunden.",
    },
    conflict: {
      title: "Periode geschlossen oder nicht verfügbar",
      description:
        "Das Ereignisdatum liegt in einem geschlossenen Geschäftsjahr oder keiner offenen Buchungsperiode.",
    },
    server: {
      title: "Buchung fehlgeschlagen",
      description:
        "Der Hauptbuchbeleg für das Anlagegut konnte nicht gebucht werden.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar. Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Bei der Verarbeitung ist ein unerwarteter Fehler aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es liegen ungespeicherte Eingaben vor.",
    },
    accountsInvalid:
      "Alle gewählten Konten müssen aktive, bebuchbare Konten dieses Unternehmens sein.",
    invalidAmount: "Der Bruttobetrag muss eine positive Ganzzahl in Cent sein.",
    invalidAccumulatedDep:
      "Die kumulierte Abschreibung muss zwischen 0 und den Anschaffungskosten liegen.",
    invalidProceeds: "Der Verkaufserlös darf nicht negativ sein.",
    missingClearingAccount:
      "Für diese Ereignisart ist ein Zugangs- oder Verrechnungskonto erforderlich.",
    missingAccumulatedDepAccount:
      "Für Abgänge ist ein Konto für kumulierte Abschreibungen erforderlich.",
    missingReceivableAccount:
      "Für Verkäufe ist ein Forderungs- oder Verrechnungskonto erforderlich.",
    missingDisposalGainAccount:
      "Für Verkäufe ist ein Konto für Abgangsgewinne erforderlich.",
    missingDisposalLossAccount:
      "Für Abgänge ist ein Konto für Abgangsverluste erforderlich.",
    unbalancedLines: "Die berechneten Buchungszeilen sind nicht ausgeglichen.",
    lowValueExpensed:
      "Diese Anlage wurde als geringwertiges Wirtschaftsgut sofort als Aufwand gebucht: Es gibt keinen Buchwert mehr.",
    periodClosed:
      "Buchung in ein geschlossenes Geschäftsjahr oder eine geschlossene Periode nicht zulässig.",
    journalPostFailed:
      "Der ausgeglichene Hauptbuchbeleg konnte nicht gespeichert werden.",
  },
};
