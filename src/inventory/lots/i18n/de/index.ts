import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lotValueByCurrency: "Wert der Chargen",
  },
  tags: {
    inventory: "lager",
    lots: "chargen",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Charge",
    SERIAL: "Seriennummer",
  },
  status: {
    OPEN: "Auf Lager",
    DEPLETED: "Aufgebraucht",
    EXPIRED: "Abgelaufen",
    QUARANTINED: "Gesperrt",
  },
  expiryStatus: {
    EXPIRED: "Abgelaufen",
    EXPIRING_SOON: "Läuft bald ab",
    OK: "Gültig",
    NONE: "Kein Ablaufdatum",
  },
  list: {
    title: "Chargen und Seriennummern",
    titleShort: "Chargen",
    description:
      "Jede Lieferung mit ihrer Chargennummer: wie viel noch da ist, was sie gekostet hat und wann sie abläuft.",
    success: "Chargen geladen",
    empty: "Noch keine Chargen",
    receiveAction: "Charge einlagern",
    consumeAction: "Ware entnehmen",
    back: "Zurück",
    openLabel: "Auf Lager",
    expiringLabel: "Abgelaufen oder bald ablaufend",
    emptyHint:
      "Lagere Ware mit Chargen- oder Seriennummer ein. So siehst du, was abläuft und was noch da ist.",
  },
  receive: {
    title: "Charge oder Seriennummer einlagern",
    titleShort: "Charge einlagern",
    description:
      "Lagert eine gelieferte Charge oder ein einzelnes nummeriertes Stück ein, mit Kosten und Ablaufdatum.",
    success: "Eingelagert",
    receivedNotice:
      "Charge {{lotNumber}} ({{quantity}} Einheiten) in {{warehouseName}} eingelagert.",
    submitAction: "Charge einlagern",
    sectionTitle: "Was ist angekommen?",
    backToList: "Alle Chargen",
    receiveAnother: "Weitere einlagern",
    moreTitle: "Weitere Angaben",
  },
  consume: {
    title: "Älteste Ware zuerst entnehmen",
    titleShort: "Ware entnehmen",
    description:
      "Entnimmt Ware zuerst aus den ältesten Chargen und bucht, was sie gekostet hat.",
    success: "Ware entnommen",
    consumedNotice:
      "{{quantity}} aus {{sliceCount}} Chargen entnommen, Kosten {{totalCost}}.",
    replayNotice:
      "Idempotente Wiederholung: bestehende FIFO-Zuordnung für Schlüssel {{idempotencyKey}} zurückgegeben.",
    submitAction: "Entnehmen",
    sectionTitle: "Was entnimmst du?",
    slicesTitle: "Aus diesen Chargen",
    backToList: "Alle Chargen",
    consumeAnother: "Weitere Entnahme",
  },
  fields: {
    counterAccountId: "Gegenkonto",
    counterAccountIdHint:
      "Konto, das gegen den Warenbestand gebucht wird. Lass das Feld leer, wenn du das Standardkonto für Wareneinsatz verwenden willst.",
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
    trackingType: "Erfasst nach",
    lotNumber: "Chargennummer",
    serialNumber: "Seriennummer",
    receivedAt: "Eingelagert am",
    expiresAt: "Ablaufdatum",
    initialQty: "Eingegangen",
    remainingQty: "Auf Lager",
    quantity: "Menge",
    unitCostCents: "Stückkosten (Cent)",
    unitCost: "Stückkosten",
    totalCostCents: "Gesamtkosten (Cent)",
    totalValue: "Warenwert",
    weightedUnitCostCents: "Gewichtete Stück-COGS (Cent)",
    currency: "Währung",
    sourceReference: "Beleg",
    movementReference: "Referenz",
    idempotencyKey: "Idempotenzschlüssel",
    issuedAt: "Ausgelagert am",
    includeExpired: "Auch abgelaufene Chargen verwenden",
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
    slices: "Verwendete Chargen",
    total: "Gesamt",
    createdAt: "Erstellt am",
    search: "Suchen",
  },
  placeholders: {
    lotNumber: "z. B. LOT-2026-001",
    serialNumber: "Nur für ein einzelnes nummeriertes Stück",
    expiresAt: "JJJJ-MM-TT",
    sourceReference: "z. B. PO-2026-0142",
    movementReference: "z. B. SO-2026-0388",
    idempotencyKey: "Eindeutiger Schlüssel gegen doppelte Entnahme",
    notes: "Optionale Lagernotiz",
  },
  errors: {
    missingRate:
      "Für die Chargenwährung fehlt zu diesem Datum ein Wechselkurs. Erfasse den Wechselkurs und versuche es erneut.",
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um auf die Chargen zuzugreifen.",
    },
    validation: {
      title: "Ungültige Chargendaten",
      description: "Prüfe Mengen, Seriennummern, Kosten und Datumsangaben.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Du darfst die Chargen dieses Unternehmens nicht verwalten.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Lager, Produkt, Lagerplatz oder Charge nicht gefunden.",
    },
    conflict: {
      title: "Nicht möglich",
      description:
        "Es ist nicht genug Ware da oder die Seriennummer ist schon vergeben.",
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
      description: "Du hast ungespeicherte Änderungen in diesem Formular.",
    },
    serialRequiresOne:
      "Serienartikel müssen die Menge 1 und eine nicht-leere Seriennummer haben.",
    duplicateSerial:
      "Diese Seriennummer ist für das ausgewählte Produkt bereits vergeben.",
    invalidBin: "Der gewählte Lagerplatz gehört nicht zum ausgewählten Lager.",
    invalidDate: "Gib ein gültiges Kalenderdatum (JJJJ-MM-TT) ein.",
    insufficientFifoStock:
      "So viel ist von diesem Produkt nicht im Lager. Gib eine kleinere Menge ein oder lagere zuerst Ware ein.",
    mixedCurrency:
      "Diese Chargen wurden in verschiedenen Währungen gekauft. Entnimm weniger, damit die Entnahme nur Chargen in einer Währung umfasst.",
  },
};
