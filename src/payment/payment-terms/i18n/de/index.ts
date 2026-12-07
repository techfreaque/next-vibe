import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Zahlungen",
  subCategory: "Zahlungsbedingungen",
  tags: {
    paymentTerms: "Zahlungsbedingungen",
  },
  defaults: {
    immediate: "Sofort fällig ohne Abzug",
    days14: "14 Tage netto",
    days30: "30 Tage netto",
    days30Discount2: "10 Tage 2 % Skonto, 30 Tage netto",
    half30: "50 % sofort, 50 % nach 30 Tagen",
  },
  describe: {
    now: "{{percent}} % sofort",
    days: "{{percent}} % nach {{days}} Tagen",
    endOfMonth: "{{percent}} % zum Monatsende nach {{days}} Tagen",
    discount: "{{discount}} % Skonto bei Zahlung innerhalb von {{days}} Tagen",
  },
  schedule: {
    heading: "Zahlungsbedingungen: {{name}}",
    instalment: "{{amount}} fällig am {{date}}",
    discount: "Bei Zahlung bis {{date}} nur {{amount}} ({{percent}} % Skonto)",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Die Firma, zu der diese Zahlungsbedingungen gehören.",
      placeholder: "Firma wählen",
    },
    termId: {
      label: "Zahlungsbedingungen",
      description: "Die Zahlungsbedingungen, die Sie ändern möchten.",
    },
    name: {
      label: "Bezeichnung",
      description:
        "Erscheint auf Rechnungen und in Auswahllisten, z. B. 30 Tage netto.",
      placeholder: "30 Tage netto",
    },
    note: {
      label: "Text auf Belegen",
      description:
        "Wird auf Rechnungen gedruckt. Leer lassen, um die Raten zu drucken.",
      placeholder: "Zahlbar innerhalb von 30 Tagen ohne Abzug.",
    },
    lines: {
      label: "Raten",
      description:
        "Jede Rate ist ein Anteil am Gesamtbetrag, fällig nach einer bestimmten Anzahl von Tagen. Zusammen ergeben die Anteile 100 %.",
    },
    percent: { label: "Anteil (%)" },
    days: { label: "Tage" },
    endOfMonth: { label: "Zum Monatsende" },
    discountPercent: { label: "Skonto (%)" },
    discountDays: { label: "Skontotage" },
  },
  response: {
    id: "ID",
    name: "Bezeichnung",
    summary: "Raten",
    note: "Text auf Belegen",
    isActive: "Aktiv",
    isDefault: "Standard",
    canWrite: "Bearbeitbar",
    lineCount: "Raten",
  },
  list: {
    title: "Zahlungsbedingungen",
    titleShort: "Zahlungsbedingungen",
    description:
      "Fälligkeiten, Raten und Skonto, die Ihre Rechnungen verwenden.",
    success: {
      title: "Zahlungsbedingungen geladen",
      description: "Die Zahlungsbedingungen der Firma werden angezeigt.",
    },
    widget: {
      add: "Neue Zahlungsbedingungen",
      edit: "Bearbeiten",
      archive: "Archivieren",
      empty: "Noch keine Zahlungsbedingungen angelegt.",
      standardBadge: "Standard",
    },
  },
  create: {
    title: "Neue Zahlungsbedingungen",
    titleShort: "Neue Bedingungen",
    description: "Legen Sie Raten und bei Bedarf Skonto fest.",
    success: {
      title: "Zahlungsbedingungen angelegt",
      description: "Sie können sie jetzt bei Kontakten und Rechnungen wählen.",
    },
  },
  update: {
    title: "Zahlungsbedingungen bearbeiten",
    titleShort: "Bedingungen bearbeiten",
    description:
      "Änderungen gelten für neue Rechnungen. Bereits gestellte Rechnungen behalten ihren Zahlungsplan.",
    success: {
      title: "Zahlungsbedingungen gespeichert",
      description: "Neue Rechnungen verwenden die geänderten Bedingungen.",
    },
  },
  archive: {
    title: "Zahlungsbedingungen archivieren",
    titleShort: "Archivieren",
    description: "Blendet diese Bedingungen in Auswahllisten aus.",
    success: {
      title: "Zahlungsbedingungen archiviert",
      description: "Sie erscheinen nicht mehr in Auswahllisten.",
    },
    widget: {
      consequence:
        "Kontakte mit diesen Bedingungen behalten sie, bis Sie andere wählen. Bereits gestellte Rechnungen bleiben unverändert.",
    },
  },
  lineEditor: {
    add: "Rate hinzufügen",
    remove: "Entfernen",
    total: "Summe: {{percent}} %",
  },
  widget: {
    back: "Zurück",
    cancel: "Abbrechen",
    create: "Anlegen",
    save: "Speichern",
  },
  errors: {
    sumNot100: "Die Anteile der Raten müssen zusammen genau 100 % ergeben.",
    discountDays:
      "Die Skontofrist darf nicht länger sein als das Zahlungsziel der Rate.",
    termNotFound: "Diese Zahlungsbedingungen gibt es in dieser Firma nicht.",
    noCompany: "Sie gehören noch keiner Firma an.",
    validation: {
      title: "Bitte Eingaben prüfen",
      description:
        "Einige Werte fehlen oder liegen außerhalb des erlaubten Bereichs.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um Zahlungsbedingungen zu verwalten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Mit Ihrer Rolle in dieser Firma können Sie keine Zahlungsbedingungen ändern.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Diese Zahlungsbedingungen gibt es in dieser Firma nicht.",
    },
    server: {
      title: "Serverfehler",
      description: "Die Zahlungsbedingungen konnten nicht verarbeitet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Zahlungsbedingungen wurden inzwischen geändert. Bitte neu laden und erneut versuchen.",
    },
  },
};
