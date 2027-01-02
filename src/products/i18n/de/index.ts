import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  catalogUnits: {
    piece: "Stück",
    box: "Schachtel",
    hour: "Stunde",
    pack: "Packung",
    license: "Lizenz",
    month: "Monat",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "Position",
    section: "Abschnitt",
    unit: "Einheit",
    noUnit: "Ohne Einheit",
    shape: "Positionen, Einheiten und Abschnitte",
    units: {
      H87: "Stk",
      HUR: "Std",
      DAY: "Tag",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "Satz",
      LS: "pauschal",
      C62: "Einh.",
    },
    counted: {
      DAY: { one: "Tag", few: "Tage", many: "Tage", other: "Tage" },
      HUR: { one: "Std", few: "Std", many: "Std", other: "Std" },
      SET: { one: "Satz", few: "Sätze", many: "Sätze", other: "Sätze" },
      C62: { one: "Einh.", few: "Einh.", many: "Einh.", other: "Einh." },
    },
    searchProduct: "Name oder Artikelnummer",
    noProduct: "Kein Produkt gefunden.",
    supplierPrice: "Lieferantenpreis",
    supplierPricesOnSave: "Lieferantenpreise kommen beim Speichern dazu",
    item: "Artikel oder Leistung",
    itemExample: "Worum geht es?",
    quantity: "Menge",
    unitPrice: "Preis je Stück ohne Steuer",
    discount: "Rabatt %",
    taxRate: "Umsatzsteuer",
    otherRate: "Anderer Steuersatz",
    total: "Gesamt",
    net: "Ohne Steuer",
    add: "Artikel oder Leistung hinzufügen",
    remove: "Artikel oder Leistung entfernen",
    empty: "Noch keine Artikel oder Leistungen. Du kannst sie später ergänzen.",
    invalid: {
      description: "Schreib dazu, worum es geht.",
      quantity: "Die Menge muss über 0 liegen.",
      unitPrice: "Trag den Preis ein.",
      discount: "Prüf den Rabatt.",
      taxRate: "Prüf den Steuersatz.",
    },
    pick: "Produkt auswählen",
    linked: "Aus der Produktliste",
    unlink: "Verknüpfung lösen",
    listPrice: "Listenpreis",
    noListPrice: "Noch kein Listenpreis: Preis bitte eintippen",
    pricesLoading: "Preise werden geladen …",
    pricesOnSave: "Listenpreise kommen beim Speichern dazu",
  },

  // Product category
  category: "Produkte",

  // Enums
  enums: {
    productType: {
      service: "Dienstleistung",
      physical: "Ware",
      digital: "Digital",
    },
  },

  // Product summary (single source of truth)
  summary:
    "Wir bieten Kostenlos (ohne Konto: {{freeCredits}} Credits/Monat, Gratis-Konto: {{freeCreditsSignedIn}}, Konto plus Newsletter: {{freeCreditsMax}}) und vier Monatspläne: {{subPrice}} für {{subCredits}} Credits, {{plusPrice}} für {{plusCredits}}, {{proPrice}} für {{proCredits}} und {{ultraPrice}} für {{ultraCredits}}. Abonnenten laden jederzeit mit Credit-Paketen nach ({{packPrice}} für {{packCredits}} Credits), die nie verfallen.",

  // Free tier product
  free: {
    name: "Kostenlos",
    description: "Starte mit kostenlosen Credits. Du brauchst keine Karte.",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "{{subCredits}} Credits pro Monat mit allen {{modelCount}} Chat-Modellen",
    longDescription:
      "Monatsabo mit {{subCredits}} Credits für alle {{modelCount}} Chat-Modelle",
    price: "Monatliche Abonnementpreise",
    cta: "Jetzt abonnieren",
    features: {
      credits: "{{subCredits}} Credits pro Monat",
      allModels: "Alle {{modelCount}} Chat-Modelle",
      allFeatures: "Alle Funktionen enthalten",
      cancel: "Jederzeit kündbar",
    },
  },

  // Higher subscription tiers (credits and prices come from config)
  subscriptionPlus: {
    name: "Plus",
  },
  subscriptionPro: {
    name: "Pro",
  },
  subscriptionUltra: {
    name: "Ultra",
  },

  // Credit pack product
  creditPack: {
    name: "Guthabenpaket",
    description:
      "Nur mit aktivem Abo erhältlich. Credits aus Paketen verfallen nicht.",
    longDescription:
      "Credits knapp vor der Verlängerung? Paket dazu. Pakete kommen zu deinen Monats-Credits hinzu und laufen nie ab.",
    features: {
      credits: "{{packCredits}} Credits pro Paket",
      allModels: "Alle {{modelCount}} Chat-Modelle enthalten",
      allFeatures: "Alle Funktionen enthalten",
      multiple: "Mehrere Pakete kaufen",
      permanent: "Credits laufen nie ab",
    },
  },

  // Großes Credit-Paket: eingestellt, nur noch in alten Käufen sichtbar.
  creditPackLarge: {
    name: "Großes Guthabenpaket (eingestellt)",
    description:
      "Nicht mehr erhältlich. Bereits gekaufte Credits bleiben gültig.",
  },
};
