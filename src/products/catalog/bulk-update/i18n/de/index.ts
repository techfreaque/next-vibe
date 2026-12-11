import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
      "Zu jedem ausgewählten Produkt sehen Sie, ob es geändert wurde.",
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
    noChange: "Wählen Sie ein Feld, das geändert werden soll.",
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
      description: "Für Firmenprodukte brauchen Sie Admin-Rechte.",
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
      description: "Speichern oder verwerfen Sie Ihre Änderungen zuerst.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Eine andere Änderung war schneller. Neu laden und erneut versuchen.",
    },
  },
};
