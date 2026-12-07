import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "lager",
    lots: "chargen",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Charge / Los",
    SERIAL: "Seriennummer",
  },
  status: {
    OPEN: "Offen",
    DEPLETED: "Aufgebraucht",
    EXPIRED: "Abgelaufen",
    QUARANTINED: "Quarantäne",
  },
  expiryStatus: {
    EXPIRED: "Abgelaufen",
    EXPIRING_SOON: "Läuft bald ab",
    OK: "Gültig",
    NONE: "Kein Ablaufdatum",
  },
  list: {
    title: "Chargen & Seriennummern",
    titleShort: "Chargen",
    description:
      "Prüfen Sie Chargen, Seriennummern, Lagerplätze, offene FIFO-Schichten und Ablaufdaten.",
    success: "Chargen geladen",
    empty: "Keine Kostenschichten entsprechen den gewählten Filtern.",
    receiveAction: "Charge einlagern",
    consumeAction: "FIFO auslagern",
    back: "Zurück",
    allStatuses: "Alle Status",
    allTrackingTypes: "Alle Nachverfolgungsarten",
    totalLabel: "Chargen gesamt",
    openLabel: "Offene Chargen",
    expiringLabel: "Läuft bald ab",
    expiredLabel: "Abgelaufen",
  },
  receive: {
    title: "Charge / Seriennummer einlagern",
    titleShort: "Charge einlagern",
    description:
      "Erfassen Sie eine eingehende Charge oder Seriennummer als Kostenschicht mit optionalem Lagerplatz und Ablaufdatum.",
    success: "Kostenschicht eingelagert",
    receivedNotice:
      "Charge {{lotNumber}} ({{quantity}} Einheiten) in {{warehouseName}} eingelagert.",
    submitAction: "Charge einlagern",
    sectionTitle: "Chargen- & Kostendaten",
    backToList: "Alle Chargen",
    receiveAnother: "Weitere einlagern",
  },
  consume: {
    title: "Bestand nach FIFO auslagern",
    titleShort: "FIFO auslagern",
    description:
      "Verbrauchen Sie die ältesten offenen Kostenschichten deterministisch nach FIFO und erfassen Sie den Wareneinsatz.",
    success: "FIFO-Entnahme gebucht",
    consumedNotice:
      "{{quantity}} Einheiten aus {{sliceCount}} Schicht(en) für {{totalCost}} entnommen.",
    replayNotice:
      "Idempotente Wiederholung: bestehende FIFO-Zuordnung für Schlüssel {{idempotencyKey}} zurückgegeben.",
    submitAction: "FIFO auslagern",
    sectionTitle: "Entnahmedaten",
    slicesTitle: "Zugeordnete FIFO-Schichten",
    backToList: "Alle Chargen",
    consumeAnother: "Neue FIFO-Entnahme",
  },
  fields: {
    counterAccountId: "Gegenkonto",
    counterAccountIdHint:
      "Konto, das gegen den Warenbestand gebucht wird. Leer lassen für das Standardkonto Wareneinsatz.",
    valuation: "Buchung im Hauptbuch",
    valuationPosted: "Gebucht",
    valuationJournalEntryId: "Buchungssatz",
    valuationReason: "Nicht gebucht, weil",
    id: "Chargen-ID",
    companyId: "Unternehmen",
    warehouseId: "Lager",
    warehouseName: "Lager",
    productId: "Produkt",
    productName: "Produkt",
    productSku: "SKU",
    binId: "Lagerplatz",
    binCode: "Lagerplatz",
    trackingType: "Nachverfolgung",
    lotNumber: "Chargennummer",
    serialNumber: "Seriennummer",
    receivedAt: "Eingelagert am",
    expiresAt: "Ablaufdatum",
    initialQty: "Anfangsmenge",
    remainingQty: "Restmenge",
    quantity: "Menge",
    unitCostCents: "Stückkosten (Cent)",
    unitCost: "Stückkosten",
    totalCostCents: "Gesamtkosten (Cent)",
    totalValue: "Schichtwert",
    weightedUnitCostCents: "Gewichtete Stück-COGS (Cent)",
    currency: "Währung",
    sourceReference: "Belegreferenz",
    movementReference: "Bewegungsreferenz",
    idempotencyKey: "Idempotenzschlüssel",
    issuedAt: "Ausgelagert am",
    includeExpired: "Abgelaufene Chargen einbeziehen",
    notes: "Notizen",
    status: "Status",
    expiryStatus: "Verfall",
    daysUntilExpiry: "Tage bis Ablauf",
    expiringWithinDays: "Läuft ab in (Tagen)",
    asOfDate: "Stichtag",
    movementId: "Bewegungs-ID",
    quantityOnHand: "Lagerbestand",
    idempotentReplay: "Idempotente Wiederholung",
    lots: "Chargen",
    slices: "FIFO-Scheiben",
    total: "Gesamt",
    createdAt: "Erstellt am",
  },
  placeholders: {
    lotNumber: "z. B. LOT-2026-001",
    serialNumber: "Erforderlich bei SERIAL (eindeutig je Produkt)",
    expiresAt: "JJJJ-MM-TT",
    sourceReference: "z. B. PO-2026-0142",
    movementReference: "z. B. SO-2026-0388",
    idempotencyKey: "Eindeutiger Schlüssel gegen doppelte Entnahme",
    notes: "Optionale Lagernotiz",
  },
  errors: {
    missingRate:
      "Für die Chargenwährung fehlt zu diesem Datum ein Wechselkurs. Kurs erfassen und erneut versuchen.",
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um auf Chargen zuzugreifen.",
    },
    validation: {
      title: "Ungültige Chargendaten",
      description:
        "Prüfen Sie Mengen, Seriennummern, Kosten und Datumsangaben.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung, Chargen dieses Unternehmens zu verwalten.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Lager, Produkt, Lagerplatz oder Charge nicht gefunden.",
    },
    conflict: {
      title: "Bestandskonflikt",
      description:
        "Nicht genügend verfügbare FIFO-Schichten oder doppelte Seriennummer.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Der Chargenvorgang konnte derzeit nicht verarbeitet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Bei der Verarbeitung der Chargen ist ein Fehler aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die Verbindung wurde unterbrochen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben ungespeicherte Änderungen in diesem Formular.",
    },
    serialRequiresOne:
      "Serienartikel müssen die Menge 1 und eine nicht-leere Seriennummer haben.",
    duplicateSerial:
      "Diese Seriennummer ist für das ausgewählte Produkt bereits vergeben.",
    invalidBin: "Der gewählte Lagerplatz gehört nicht zum ausgewählten Lager.",
    invalidDate: "Geben Sie ein gültiges Kalenderdatum (JJJJ-MM-TT) ein.",
    insufficientFifoStock:
      "Nicht genügend offene FIFO-Schichten für die angeforderte Menge.",
    mixedCurrency:
      "Verfügbare FIFO-Schichten enthalten unterschiedliche Währungen.",
  },
};
