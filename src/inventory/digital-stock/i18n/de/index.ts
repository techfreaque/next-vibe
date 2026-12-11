import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Lager",
  tags: {
    inventory: "Lager",
    digital: "digitaler Bestand",
  },
  get: {
    title: "Digitaler Bestand",
    titleShort: "Digitaler Bestand",
    description:
      "Guthaben bei jedem KI-Anbieter als Lagerbestand: Stand, Wert, Meldebestand sowie Aufladungen und Verbrauch je Monat. Dazu die Tarife und Pakete, die Sie verkaufen, mit verkauften Stück.",
    success: "Digitaler Bestand geladen",
    back: "Zurück",
    pickCompany: "Wählen Sie eine Firma, um ihren digitalen Bestand zu sehen.",
    walletsSection: "Anbieterguthaben",
    walletsHint:
      "Stände aus den stündlichen Anbieterabfragen. Meldebestand = Warnschwelle für niedriges Guthaben.",
    walletsEmpty:
      "Diese Firma hat keine Anbieterkonten. Sie erscheinen, sobald ein Anbieter in Finanzen mit ihr verknüpft ist.",
    movementsSection: "Bewegungen je Monat",
    movementsHint:
      "Gemessene Monate summieren die stündlichen Abfragen und enden auf dem gezählten Stand. Geschätzte Monate nehmen ihre Aufladungen aus Rechnungen und Bankzeilen. Die erste Messung ist die Inventur: Verbrauch, den unser Protokoll nicht erfasst hat, verteilt sich nach den Aufladungen auf diese Monate.",
    allProviders: "Alle Anbieter",
    productsSection: "Digitale Produkte",
    productsHint:
      "Digitale Artikel im Katalog. Tarife und Credit-Pakete kommen automatisch aus der Preiskonfiguration. Verkaufte Stück zählen bezahlte Rechnungszeilen im Jahr.",
    productsEmpty: "Im Katalog dieser Firma gibt es keine digitalen Produkte.",
    tieHint:
      "Das Anbieterguthaben ist {{value}} wert. Das Konto für geleistete Vorauszahlungen weist {{ledger}} aus: {{gap}} Guthaben stehen noch als Aufwand in den Büchern.",
    tieOk: "Das Vorauszahlungskonto stimmt mit dem Anbieterguthaben überein.",
    autoTopUp: "Automatische Aufladung",
    retired: "Eingestellt",
    noValue: "Tarif-Credits ohne Geldwert",
    creditsUnit: "Credits",
  },
  fields: {
    companyId: "Firma",
    year: "Jahr",
    currency: "Währung",
    walletValue: "Guthaben gesamt",
    prepaidLedgerBalance: "Vorauszahlung in den Büchern",
    unbookedPrepaid: "Noch nicht gebucht",
    lowCount: "Niedrig oder leer",
    wallets: "Guthabenkonten",
    movements: "Bewegungen",
    products: "Produkte",
    provider: "Anbieter",
    balance: "Stand",
    value: "Wert",
    reorderPoint: "Meldebestand",
    status: "Status",
    lastReading: "Letzte Abfrage",
    receipts: "Aufladungen",
    issues: "Verbrauch",
    month: "Monat",
    opening: "Anfangsbestand",
    adjustments: "Inventurdifferenz",
    closing: "Endbestand",
    closingValue: "Wert am Monatsende",
    basis: "Quelle",
    product: "Produkt",
    sku: "SKU",
    interval: "Abrechnung",
    prices: "Preise",
    unitsSold: "Verkauft",
    revenue: "Fakturiert",
    lastSold: "Letzter Verkauf",
  },
  status: {
    ok: "Vorhanden",
    low: "Niedrig",
    out: "Leer",
    unknown: "Keine Abfrage",
  },
  basis: {
    measured: "Gemessen",
    estimated: "Geschätzt",
  },
  interval: {
    MONTHLY: "Monatlich",
    YEARLY: "Jährlich",
    oneTime: "Einmalig",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfen Sie Firma und Jahr.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um den digitalen Bestand zu sehen.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Sie dürfen den Bestand dieser Firma nicht sehen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Diese Firma gibt es nicht oder sie ist inaktiv.",
    },
    conflict: {
      title: "Konflikt",
      description: "Die Daten haben sich geändert, bitte neu laden.",
    },
    server: {
      title: "Serverfehler",
      description: "Der digitale Bestand konnte nicht ermittelt werden.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die Anfrage hat den Server nicht erreicht.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas Unerwartetes ist schiefgelaufen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Erst speichern oder verwerfen.",
    },
  },
};
