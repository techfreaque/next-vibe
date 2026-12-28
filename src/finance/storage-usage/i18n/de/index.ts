import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Speicherbelegung und Kosten",
  titleShort: "Speicher",
  description:
    "Wie viel Platz Ihre Belege, Originaldokumente und Anhänge belegen, wie schnell das wächst und was es pro Monat kostet.",
  submit: "Speicher anzeigen",
  success: "Speicher berechnet",
  noPrice: "Preis eingeben",
  noFiles: "Noch keine Dateien gespeichert.",
  duplicateNote:
    "{{count}} Anhänge sind identische Kopien einer anderen Datei ({{size}}). Entfernen Sie sie an den jeweiligen Datensätzen, um Platz zu sparen.",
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
    currencyPlaceholder: "Unternehmenswährung",
    moreOptions: "Weitere Optionen",
    companyId: "Unternehmen",
    pricePerGbMonth: "Preis pro GB und Monat",
    pricePerGbMonthHelp:
      "Was Ihr Speicheranbieter berechnet, inklusive Backups. Leer: nur Größen, keine Kosten.",
    priceCurrency: "Währung des Preises",
    priceCurrencyHelp: "Leer: Unternehmenswährung.",
    quotaMb: "Speicherlimit (MB)",
    quotaMbHelp:
      "Optional. Warnt ab 80 % und zeigt an, wann das Limit erreicht ist.",
    reportCompanyName: "Unternehmen",
    totalBytes: "Insgesamt gespeichert",
    totalFiles: "Dateien",
    stores: "Nach Art",
    store: "Art",
    files: "Dateien",
    size: "Größe",
    duplicateBytes: "Doppelte Kopien",
    duplicateFiles: "Doppelte Dateien",
    growth: "Wachstum pro Monat",
    month: "Monat",
    addedFiles: "Neue Dateien",
    addedBytes: "Hinzugekommen",
    cumulativeBytes: "Gesamt am Monatsende",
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
        "Die Anfrage hat den Server nicht erreicht. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um die Speicherbelegung zu sehen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Ihre Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Das Unternehmen gibt es hier nicht.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Berechnung ist fehlgeschlagen. Bitte später erneut versuchen.",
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
        "Die Daten haben sich beim Lesen geändert. Bitte erneut versuchen.",
    },
  },
};
