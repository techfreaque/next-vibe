import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  group: {
    title: "Preise einer Gruppe ändern",
    category: "Produktgruppe",
    percent: "Preisänderung",
    hint: "Gib 5 ein, um die Preise um 5 % zu erhöhen. Mit einem Minuszeichen senkst du sie.",
    apply: "Verkaufspreise ändern",
    saved: "Die Preise von {{count}} Produkten wurden um {{change}} geändert.",
    view: "Produkte der Gruppe ansehen",
    categoryError: "Wähl eine Gruppe mit Produkten in diesem Unternehmen.",
    percentError:
      "Gib einen Prozentsatz über −100 und bis 1000 ein. 0 ändert keinen Preis.",
    scope:
      "Du änderst die Verkaufspreise der ganzen Gruppe. Bisherige Belege behalten ihre Preise. Die Regeln deiner Preislisten gelten weiter.",
    preview: "Prüf die neuen Preise",
    before: "Bisher",
    after: "Danach",
    example: "{{before}} → {{after}}",
  },
  tags: {
    products: "produkte",
  },
  enums: {
    productType: {
      service: "Dienstleistung",
      physical: "Physisches Produkt",
      digital: "Digital",
    },
  },
  title: "Ausgewählte Produkte bearbeiten",
  titleShort: "Produkte bearbeiten",
  description:
    "Ein Feld für viele Produkte auf einmal setzen: Art, Kategorie, aktiv, Einheit, Währung oder Steuersatz.",
  success: {
    title: "Produkte aktualisiert",
    description:
      "Du siehst bei jedem ausgewählten Produkt, ob es geändert wurde.",
  },
  fields: {
    ids: "Produkte",
    type: "Art",
    categoryId: "Kategorie",
    isActive: "Aktiv",
    isActiveHint:
      "Inaktive Produkte bleiben auf früheren Belegen, erscheinen aber nicht mehr auf neuen.",
    unit: "Einheit",
    unitPlaceholder: "z. B. Stück, Stunde, kg",
    currency: "Währung",
    defaultTaxRate: "Standard-Steuersatz",
    defaultTaxRateHint: "Als Anteil: 0,2 steht für 20 %.",
  },
  response: {
    updated: "Geändert",
    failed: "Nicht geändert",
    results: "Ergebnis je Produkt",
  },
  errors: {
    noChange: "Wähle ein Feld, das du ändern willst.",
    validation: {
      title: "Wert prüfen",
      description: "Der Wert fehlt oder hat das falsche Format.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Der Server ist nicht erreichbar. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Bitte anmelden",
      description: "Produkte gehören zu einem Konto.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Für Firmenprodukte brauchst du Admin-Rechte.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Einige Produkte gibt es nicht.",
    },
    server: {
      title: "Serverfehler",
      description: "Bei uns ist etwas schiefgelaufen. Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Erneut versuchen oder die Seite neu laden.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Eine andere Änderung war schneller. Neu laden und erneut versuchen.",
    },
  },
};
