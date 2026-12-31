import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    storageProjectedBytes: "Erwarteter Speicher in 12 Monaten",
    storageProjectedCost: "Speicherkosten pro Monat in 12 Monaten",
    storageCostNow: "Speicherkosten pro Monat heute",
    storageQuota: "Speicherlimit",
  },
  title: "Speicherbelegung und Kosten",
  titleShort: "Speicher",
  description:
    "Prüfe den Speicherbedarf deines Unternehmens und schätze die Speicherkosten.",
  submit: "Bericht aktualisieren",
  success: "Speicher berechnet",
  noPrice: "Ohne Preis keine Kostenschätzung",
  noFiles: "Noch keine Dateien gespeichert.",
  duplicateNote:
    "Überzählige Kopien in aktiven Anhängen: {{count}} ({{size}}). Entfernte Anhänge belegen bis zur endgültigen Löschung weiterhin Speicherplatz.",
  unknown: "Unbekannt",
  loading: "Speicherbericht wird geladen …",
  estimates: "Kosten und Kapazität",
  scope:
    "Alle drei Kategorien zählen zur Summe. Der Bericht erfasst die Dateigrößen ohne Sicherungskopien und zusätzlichen Datenbankbedarf.",
  growthScope:
    "Der jüngste Monat ist noch offen. Der Bericht zählt nur Dateien, die zum angegebenen Stand noch gespeichert sind.",
  usage: "{{size}} · Dateien: {{count}}",
  growthRow: "Neu: {{added}} ({{count}} Dateien) · Bestand: {{total}}",
  fileRow: "{{store}} · {{date}} · {{size}}",
  utc: "{{time}} UTC",
  tags: {
    storage: "Speicher",
    costs: "Kosten",
  },
  enums: {
    store: {
      originals: "Originalbelege der Buchhaltung",
      attachments: "Anhänge",
      deletedAttachments: "Entfernte Anhänge (für den Prüfpfad aufbewahrt)",
    },
    quota: {
      noQuota: "Kein Limit gesetzt",
      ok: "Innerhalb des Limits",
      near: "Nahe am Limit",
      over: "Über dem Limit",
    },
  },
  fields: {
    snapshotAt: "Stand",
    currencyPlaceholder: "Unternehmenswährung",
    moreOptions: "Preis und Speicherlimit",
    companyId: "Unternehmen",
    pricePerGbMonth: "Preis pro GiB und Monat",
    pricePerGbMonthHelp:
      "Gib den Preis ein, um die monatlichen Kosten für die erfassten Dateien zu schätzen.",
    priceCurrency: "Währung des Preises",
    priceCurrencyHelp: "Leer: Unternehmenswährung.",
    quotaMb: "Speicherlimit (MiB)",
    quotaMbHelp:
      "Optional. Warnt ab 80 % und zeigt an, wann das Limit erreicht ist.",
    reportCompanyName: "Unternehmen",
    totalBytes: "Insgesamt gespeichert",
    totalFiles: "Dateien",
    stores: "Speicherbestand",
    store: "Art",
    files: "Dateien",
    size: "Größe",
    duplicateBytes: "Doppelte Kopien",
    duplicateFiles: "Doppelte Dateien",
    growth: "Monatliche Zugänge im Speicherbestand",
    month: "Monat",
    addedFiles: "Neue Dateien",
    addedBytes: "Hinzugekommen",
    cumulativeBytes: "Bestand bis zum Monat",
    averageMonthlyGrowthBytes:
      "Durchschnittliches Wachstum pro Monat (letzte 6 Monate)",
    projectedBytes12Months: "Erwartet in 12 Monaten",
    monthlyCost: "Kosten pro Monat aktuell",
    projectedMonthlyCost12Months: "Kosten pro Monat in 12 Monaten",
    usedPercent: "Limit genutzt",
    quotaStatus: "Limit",
    monthsUntilFull: "Monate bis zum Erreichen des Limits",
    largestFiles: "Größte Dateien",
    filename: "Datei",
    storedAt: "Gespeichert am",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Einige Werte fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description:
        "Die Anfrage hat den Server nicht erreicht. Versuch es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um die Speicherbelegung zu sehen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Deine Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Das Unternehmen gibt es hier nicht.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Berechnung ist fehlgeschlagen. Versuch es später erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Die Anfrage ist fehlgeschlagen. Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Daten haben sich beim Lesen geändert. Versuch es erneut.",
    },
  },
};
