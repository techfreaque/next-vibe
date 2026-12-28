import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Anlagevermögen",
    lifecycle: "Lebenszyklus-Buchungen",
  },
  eventType: {
    ACQUISITION_POST: "Gekauft",
    TECHNICAL_IMPROVEMENT: "Aufgewertet oder erweitert",
    DISPOSAL_SALE: "Verkauft",
    DISPOSAL_SCRAP: "Verschrottet oder verloren",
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
    eventType: "Was ist passiert?",
    eventDate: "Datum",
    currency: "Währung",
    amountCents: "Bruttobetrag (Cent)",
    accumulatedDepreciationCents: "Kumulierte Abschreibung (Cent)",
    proceedsCents: "Verkaufserlös (Cent)",
    netBookValueCents: "Restbuchwert",
    gainOrLossCents: "Gewinn / Verlust",
    assetAccountId: "Anlagenkonto",
    clearingAccountId: "Bezahlt über",
    accumulatedDepAccountId: "Konto für bisherige Abschreibungen",
    receivableOrClearingAccountId: "Geldeingang auf",
    disposalGainAccountId: "Konto für einen Gewinn",
    disposalLossAccountId: "Konto für einen Verlust",
    notes: "Hinweise",
    idempotencyKey: "Idempotenzschlüssel",
    journalEntry: "Buchungsbeleg",
    total: "Ereignisse gesamt",
    events: "Lebenszyklus-Ereignisse",
    idempotentReplay: "Idempotente Wiederholung",
    purchasePrice: "Kaufpreis netto",
    improvementCost: "Kosten der Aufwertung netto",
    originalPrice: "Ursprünglicher Kaufpreis",
    writtenOff: "Bisher abgeschrieben",
    salePrice: "Verkaufspreis netto",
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
    noAccounts:
      "Es sind keine bebuchbaren Konten verfügbar. Lege im Kontenplan ein aktives Buchungskonto an.",
    title: "Kauf, Verkauf oder Abgang einer Anlage buchen",
    titleShort: "Anlage buchen",
    description:
      "Trägt Kauf, Aufwertung, Verkauf oder Verschrottung einer Anlage in Ihre Bücher ein.",
    success: "Gebucht",
    submitAction: "Buchen",
    viewListAction: "Alle Anlagenbuchungen",
    previewTitle: "Das wird gebucht",
    receiptTitle: "Gebucht",
    replayNotice:
      "Das war bereits gebucht. Sie sehen die erste Buchung, es wurde nichts doppelt gebucht.",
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
    invalidAmount: "Geben Sie einen Betrag über 0 ein.",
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
