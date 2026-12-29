import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "lager",
    valuation: "bewertung",
    ageing: "altersstruktur",
  },
  buckets: {
    "0-30": "0–30 Tage",
    "31-60": "31–60 Tage",
    "61-90": "61–90 Tage",
    "91-180": "91–180 Tage",
    "180+": "180+ Tage",
  },
  expiryStatus: {
    EXPIRED: "Abgelaufen",
    EXPIRING_SOON: "Läuft bald ab",
    OK: "Gültig",
    NONE: "Kein Ablaufdatum",
  },
  lotStatus: {
    OPEN: "Offen",
    DEPLETED: "Aufgebraucht",
    EXPIRED: "Abgelaufen",
    QUARANTINED: "Quarantäne",
  },
  report: {
    title: "FIFO-Bewertung & Lageralterung",
    titleShort: "Bewertung & Alter",
    description:
      "Was deine Chargen wert sind, wie lange sie schon auf Lager sind und welche bald ablaufen.",
    success: "Bestandsbewertung geladen",
    empty: "Noch keine Waren als Charge gebucht",
    pickCompany: "Wähle ein Unternehmen, um die FIFO-Bewertung zu sehen.",
    back: "Zurück",
    receiveLotAction: "Charge einlagern",
    consumeFifoAction: "FIFO auslagern",
    stocktakeAction: "Inventur",
    totalValueLabel: "FIFO-Wert ({{currency}})",
    openQtyLabel: "Offene Menge ({{currency}})",
    expiringSoonLabel: "Läuft bald ab (≤ {{days}} T.)",
    expiredLabel: "Abgelaufene Chargen",
    ageingSection: "Altersstruktur ({{currency}})",
    expiryAlertSection: "Ablaufwarnungen",
    expiryAlertEmpty:
      "Keine Chargen sind abgelaufen oder laufen innerhalb von {{days}} Tagen ab.",
    warehouseSection: "Bewertung nach Lager",
    productSection: "Bewertung nach Produkt",
    lotSection: "Offene FIFO-Chargen",
    daysLeft: "noch {{days}} T.",
    daysPast: "{{days}} T. überfällig",
    emptyHint:
      "Dieser Bericht zeigt, wie alt Chargen sind und welche ablaufen. Den Wert des übrigen Bestands findest du in der Bestandsübersicht.",
    stockLevels: "Bestände",
  },
  fields: {
    companyId: "Unternehmen",
    warehouseId: "Lager",
    productId: "Produkt",
    asOfDate: "Stichtag",
    expiringWithinDays: "Läuft ab in (Tagen)",
    currency: "Währung",
    bucket: "Altersklasse",
    quantity: "Menge",
    value: "FIFO-Wert",
    share: "Anteil",
    lotCount: "Chargen",
    warehouseName: "Lager",
    productName: "Produkt",
    lotNumber: "Chargennummer",
    serialNumber: "Seriennummer",
    binCode: "Lagerplatz",
    receivedAt: "Eingelagert",
    expiresAt: "Ablaufdatum",
    ageDays: "Alter (Tage)",
    unitCost: "Stückkosten",
    weightedUnitCost: "Gew. Stückkosten",
    expiryStatus: "Verfallstatus",
    status: "Status",
    currencySummaries: "Währungssummen",
    warehouseSummaries: "Lagersummen",
    productSummaries: "Produktsummen",
    lots: "Kostenschichten",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um die Bestandsbewertung zu sehen.",
    },
    validation: {
      title: "Ungültige Filter",
      description:
        "Prüfe das Unternehmen, den Stichtag und die Frist bis zum Ablauf.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du darfst die Bestandsbewertung dieses Unternehmens nicht einsehen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Das gewählte Lager oder Unternehmen wurde nicht gefunden.",
    },
    conflict: {
      title: "Bewertungskonflikt",
      description: "Die Bestandsbewertung konnte nicht abgestimmt werden.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Bestandsbewertung konnte derzeit nicht berechnet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Bei der Bestandsbewertung ist ein Fehler aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description:
        "Die Verbindung wurde beim Laden der Bewertung unterbrochen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast Änderungen an den Filtern noch nicht gespeichert.",
    },
    invalidDate: "Gib ein gültiges Kalenderdatum (JJJJ-MM-TT) ein.",
  },
};
