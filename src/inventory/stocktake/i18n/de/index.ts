import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "lager",
    stocktake: "inventur",
    accounting: "buchhaltung",
  },
  status: {
    DRAFT: "Entwurf",
    COUNTING: "In Zählung",
    POSTED: "Gebucht",
    CANCELLED: "Storniert",
  },
  list: {
    title: "Inventuren",
    titleShort: "Inventur",
    description:
      "Verwalten Sie Stichtagsinventuren, Soll-Ist-Abweichungen und Hauptbuch-Differenzbuchungen.",
    success: "Inventuren geladen",
    empty: "Für dieses Unternehmen wurden noch keine Inventuren erfasst.",
    pickCompany: "Wählen Sie ein Unternehmen aus, um Inventuren anzuzeigen.",
    createAction: "Neue Inventur",
    postAction: "Abweichung buchen",
    openJournal: "Journal öffnen",
    allStatuses: "Alle Status",
    back: "Zurück",
    totalLabel: "Inventuren gesamt",
    postedLabel: "Gebuchte Inventuren",
    openLabel: "Offene Inventuren",
  },
  create: {
    title: "Inventursitzung anlegen",
    titleShort: "Neue Inventur",
    description:
      "Erfassen Sie Stichtagsbestände, tragen Sie Zählmengen ein und berechnen Sie Abweichungen.",
    success: "Inventursitzung erstellt",
    createdNotice:
      "Inventur {{sessionNumber}} mit {{lineCount}} Position(en) und Nettoabweichung {{netVariance}} erstellt.",
    submitAction: "Inventur anlegen",
    postNowAction: "Abweichungen in Bestand & Hauptbuch buchen",
    backToList: "Alle Inventuren",
    sessionSection: "Inventurdaten",
    accountsSection: "Hauptbuchkonten für Abweichungen",
    linesSection: "Zählpositionen",
    addLine: "Position hinzufügen",
    removeLine: "Entfernen",
  },
  post: {
    title: "Inventurabweichungen buchen",
    titleShort: "Inventur buchen",
    description:
      "Buchen Sie atomar Bestandskorrekturen, Chargenänderungen und einen ausgeglichenen Journaleintrag.",
    success: "Inventur gebucht",
    postedNotice:
      "Inventur {{sessionNumber}} gebucht ({{adjustedLineCount}} Korrektur(en), Nettoabweichung {{netVariance}}).",
    replayNotice:
      "Idempotente Wiederholung: bestehendes Ergebnis für Inventur {{sessionNumber}} zurückgegeben.",
    submitAction: "Inventur buchen",
    sectionTitle: "Buchungsbestätigung",
    openJournal: "Journaleintrag anzeigen",
    backToList: "Alle Inventuren",
  },
  fields: {
    id: "Sitzungs-ID",
    sessionId: "Inventursitzung",
    companyId: "Unternehmen",
    warehouseId: "Lager",
    warehouseName: "Lager",
    sessionNumber: "Inventurnummer",
    asOfDate: "Stichtag",
    currency: "Währung",
    status: "Status",
    inventoryAssetAccountId: "Bestandskonto",
    varianceAccountId: "Inventurdifferenzkonto",
    varianceJournalEntryId: "Differenz-Journaleintrag",
    varianceJournalEntryNumber: "Journaleintrag",
    notes: "Notizen",
    idempotencyKey: "Idempotenzschlüssel",
    lines: "Zählpositionen",
    productId: "Produkt",
    productName: "Produkt",
    binId: "Lagerplatz",
    lotId: "Charge",
    systemQty: "Sollmenge",
    countedQty: "Istmenge",
    varianceQty: "Abweichung",
    unitCostCents: "Stückkosten (Cent)",
    varianceValueCents: "Abweichungswert (Cent)",
    netVarianceValue: "Nettoabweichung",
    reason: "Grund",
    lineCount: "Positionen",
    varianceLineCount: "Abweichungszeilen",
    adjustedLineCount: "Korrigierte Zeilen",
    idempotentReplay: "Idempotente Wiederholung",
    postedAt: "Gebucht am",
    createdAt: "Erstellt am",
    sessions: "Inventuren",
    total: "Gesamt",
    actions: "Aktionen",
  },
  placeholders: {
    asOfDate: "JJJJ-MM-TT",
    notes: "Hinweise zur Zählung oder zum Prüfumfang",
    idempotencyKey: "Eindeutiger Schlüssel gegen Doppelbuchungen",
    reason: "z. B. Bruch, Fehlbestand, Mehrbestand",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um auf Inventuren zuzugreifen.",
    },
    validation: {
      title: "Ungültige Inventurdaten",
      description:
        "Prüfen Sie Lager, Stichtag, Zählmengen und Hauptbuchkonten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung, Inventuren dieses Unternehmens zu verwalten.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Inventursitzung, Lager, Produkt oder Charge nicht gefunden.",
    },
    conflict: {
      title: "Inventurkonflikt",
      description:
        "Die Inventur kann nicht gebucht werden (bereits gebucht, storniert, Bestandsverletzung oder geschlossene Periode).",
    },
    server: {
      title: "Serverfehler",
      description: "Die Inventur konnte derzeit nicht verarbeitet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Bei der Inventur ist ein unerwarteter Fehler aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die Verbindung wurde unterbrochen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben ungespeicherte Änderungen in diesem Formular.",
    },
    invalidDate: "Geben Sie einen gültigen Stichtag (JJJJ-MM-TT) ein.",
    invalidAccount:
      "Bestands- und Differenzkonto müssen aktive, bebuchbare Konten dieses Unternehmens sein.",
    missingAccounts:
      "Für eine Abweichung ungleich null sind Bestands- und Differenzkonto erforderlich.",
    periodClosed:
      "Keine offene Buchungsperiode deckt den Inventur-Stichtag ab.",
    alreadyPosted: "Diese Inventursitzung wurde bereits gebucht.",
    sessionCancelled: "Stornierte Inventuren können nicht gebucht werden.",
    invalidLot:
      "Die referenzierte Charge gehört nicht zu diesem Lager und Produkt.",
    lotUnderflow:
      "Die Abweichungskorrektur würde die verknüpfte Charge unter null senken.",
    insufficientStock:
      "Die Bestandskorrektur verstößt gegen die Negativbestandsrichtlinie des Lagers.",
    duplicateIdempotencyKey:
      "Dieser Idempotenzschlüssel wurde bereits für eine andere Inventur verwendet.",
    lotCurrencyMismatch:
      "Die Währung der referenzierten Charge stimmt nicht mit der Währung der Inventur überein.",
    missingExchangeRate:
      "Kein Wechselkurs verfügbar, um die Inventurwährung in die Unternehmenswährung umzurechnen.",
    invalidSerialQty:
      "Seriennummern-Chargen müssen eine Zählmenge von 0 oder 1 haben.",
    unbalancedJournal:
      "Die berechneten Inventurdifferenz-Buchungszeilen sind ungültig oder unausgeglichen.",
  },
};
