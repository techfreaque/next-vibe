import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "lager",
    stocktake: "inventur",
    accounting: "buchhaltung",
  },
  status: {
    DRAFT: "Entwurf",
    COUNTING: "Gezählt",
    POSTED: "Korrigiert",
    CANCELLED: "Storniert",
  },
  list: {
    title: "Inventuren",
    titleShort: "Inventuren",
    description:
      "Zähle, was wirklich im Regal liegt, und korrigiere Bestand und Buchhaltung.",
    success: "Inventuren geladen",
    empty: "Noch keine Inventur",
    createAction: "Neue Inventur",
    back: "Zurück",
    openLabel: "Gezählt, Bestand noch offen",
  },
  create: {
    title: "Neue Inventur",
    titleShort: "Neue Inventur",
    description:
      "Zähle die Ware in einem Lager. Bei Produkten ohne Eingabe bleibt der Bestand unverändert.",
    success: "Zählung gespeichert",
    createdNotice:
      "{{sessionNumber}}: {{lineCount}} Produkt(e) gezählt, Wert der Differenz {{netVariance}}. Der Bestand ändert sich erst mit der Korrektur.",
    submitAction: "Zählung speichern",
    postNowAction: "Bestand und Buchhaltung korrigieren",
    backToList: "Alle Inventuren",
    accountsSection: "Stichtag, Konten und Notizen",
    addLine: "Weiteres Produkt hinzufügen",
    removeLine: "Entfernen",
    countHint:
      "Trag die gezählte Menge ein. Lass das Feld bei Produkten leer, die du nicht gezählt hast.",
    allMatch: "Alles stimmt",
    summary: "{{count}} von {{total}} Produkten gezählt, Differenz {{value}}",
    pickWarehouse: "Wähle ein Lager, um seine Produkte zu sehen.",
    noStock:
      "In diesem Lager liegt noch nichts. Füge die Produkte hinzu, die du gefunden hast.",
    defaultAccount: "Standardkonto",
    uncountedOnly: "Nur noch nicht gezählte Produkte",
    noMatchingRows: "Keine Produkte entsprechen diesen Filtern.",
    searchProducts: "Produkt oder Artikelnummer suchen",
  },
  post: {
    accountsSection: "Konten",
    title: "Bestand und Buchhaltung korrigieren",
    titleShort: "Bestand und Buchhaltung korrigieren",
    description:
      "Der Bestand wird auf die gezählten Mengen gesetzt und die Differenz gebucht.",
    success: "Bestand und Buchhaltung korrigiert",
    postedNotice:
      "{{sessionNumber}}: {{adjustedLineCount}} Produkt(e) korrigiert, Wert der Differenz {{netVariance}}.",
    replayNotice:
      "Idempotente Wiederholung: bestehendes Ergebnis für Inventur {{sessionNumber}} zurückgegeben.",
    submitAction: "Bestand und Buchhaltung korrigieren",
    openJournal: "Journaleintrag anzeigen",
    backToList: "Alle Inventuren",
    consequence:
      "Der Bestand wird auf die gezählten Mengen geändert, eine Wertdifferenz wird gebucht. Das lässt sich nicht rückgängig machen.",
  },
  fields: {
    id: "Sitzungs-ID",
    sessionId: "Inventursitzung",
    companyId: "Unternehmen",
    warehouseId: "Lager",
    warehouseName: "Lager",
    sessionNumber: "Nummer",
    asOfDate: "Stichtag",
    currency: "Währung",
    status: "Status",
    inventoryAssetAccountId: "Bestandskonto",
    varianceAccountId: "Konto für die Differenz",
    varianceJournalEntryId: "Differenz-Journaleintrag",
    varianceJournalEntryNumber: "Journaleintrag",
    notes: "Notizen",
    idempotencyKey: "Idempotenzschlüssel",
    lines: "Zählpositionen",
    productId: "Produkt",
    productName: "Produkt",
    binId: "Lagerplatz",
    lotId: "Charge",
    systemQty: "Soll",
    countedQty: "Gezählt",
    varianceQty: "Differenz",
    unitCostCents: "Stückkosten (Cent)",
    varianceValueCents: "Abweichungswert (Cent)",
    netVarianceValue: "Wert der Differenz",
    reason: "Grund",
    lineCount: "Produkte",
    varianceLineCount: "Produkte mit Differenz",
    adjustedLineCount: "Korrigierte Produkte",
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
    currency: "Unternehmenswährung",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um auf die Inventuren zuzugreifen.",
    },
    validation: {
      title: "Ungültige Inventurdaten",
      description:
        "Prüfe Lager, Stichtag, gezählte Mengen und Hauptbuchkonten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du darfst die Inventuren dieses Unternehmens nicht verwalten.",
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
      description: "Du hast ungespeicherte Änderungen in diesem Formular.",
    },
    invalidDate: "Gib einen gültigen Stichtag (JJJJ-MM-TT) ein.",
    invalidAccount:
      "Bestands- und Differenzkonto müssen aktive, bebuchbare Konten dieses Unternehmens sein.",
    missingAccounts:
      "Das Unternehmen hat kein Konto für Bestand oder Wareneinsatz. Wähle beide Konten aus oder lege sie im Kontenplan an.",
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
