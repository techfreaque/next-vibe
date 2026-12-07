import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Hauptbuch",
  titleShort: "Hauptbuch",
  description:
    "Alle Sachkonten mit Anfangsbestand, jeder Buchung samt Beleg und dem Endbestand.",
  tag: "Hauptbuch",
  company: {
    label: "Unternehmen",
    description: "Das Unternehmen, dessen Bücher du lesen willst.",
    placeholder: "Unternehmen auswählen",
  },
  currency: {
    label: "Währung",
    description:
      "Leer lassen für die Hauswährung. Mit Währungscode erscheinen nur Buchungen in dieser Währung.",
  },
  dateFrom: {
    label: "Von",
    description: "Erster Tag des Zeitraums.",
  },
  dateTo: {
    label: "Bis",
    description: "Letzter Tag des Zeitraums.",
  },
  accountCodeFrom: {
    label: "Konto von",
    description: "Kleinste Kontonummer im Bericht.",
  },
  accountCodeTo: {
    label: "Konto bis",
    description: "Größte Kontonummer im Bericht.",
  },
  accountType: {
    label: "Kontoart",
    description:
      "Nur Aktiva, Passiva, Eigenkapital, Erträge oder Aufwendungen zeigen.",
  },
  accountTypes: {
    ASSET: "Aktiva",
    LIABILITY: "Passiva",
    EQUITY: "Eigenkapital",
    REVENUE: "Erträge",
    EXPENSE: "Aufwendungen",
  },
  page: {
    label: "Seite",
  },
  pageSize: {
    label: "Konten pro Seite",
    description:
      "So viele Konten zeigt eine Seite, jeweils mit allen Buchungen.",
  },
  columns: {
    code: "Kontonr.",
    account: "Konto",
    opening: "Anfangsbestand",
    debit: "Soll",
    credit: "Haben",
    closing: "Endbestand",
    date: "Datum",
    entry: "Buchung",
    source: "Beleg",
    partner: "Geschäftspartner",
    description: "Buchungstext",
    balance: "Saldo",
  },
  totals: {
    accounts: "Konten",
    debits: "Summe Soll",
    credits: "Summe Haben",
    balanced: "Soll gleich Haben",
  },
  widget: {
    back: "Zurück",
    selectCompany: "Wähle ein Unternehmen, um sein Hauptbuch zu öffnen.",
    loading: "Hauptbuch wird geladen",
    empty: "Keine Buchungen und keine Salden in diesem Zeitraum.",
    noLines: "Keine Buchungen im Zeitraum",
    openingRow: "Anfangsbestand",
    closingRow: "Endbestand",
    periodTotal: "Verkehrszahlen",
    balanced: "Soll und Haben stimmen im Zeitraum überein.",
    unbalanced: "Soll und Haben weichen um {{amount}} ab.",
    pageInfo: "Konten {{from}} bis {{to}} von {{total}}",
    previous: "Vorherige Konten",
    next: "Weitere Konten",
    openEntry: "Buchung {{entry}} öffnen",
    openSource: "Beleg öffnen",
    downloadCsv: "CSV herunterladen",
    copyCsv: "CSV kopieren",
    copiedCsv: "CSV kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    mixedCurrency:
      "Buchungen in mehreren Währungen ohne Wert in Hauswährung. Wähle eine Währung.",
  },
  success: {
    title: "Hauptbuch bereit",
    description: "Buchungen und Salden für den Zeitraum sind geladen.",
  },
  errors: {
    validation: {
      title: "Filter prüfen",
      description: "Wähle ein Unternehmen und einen gültigen Zeitraum.",
    },
    unauthorized: {
      title: "Anmeldung nötig",
      description: "Melde dich an, um das Hauptbuch zu lesen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Du hast keinen Zugriff auf die Bücher dieses Unternehmens.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Unternehmen oder Konto nicht gefunden.",
    },
    server: {
      title: "Hauptbuch nicht geladen",
      description: "Lade den Bericht erneut.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    conflict: {
      title: "Mehrere Währungen",
      description:
        "Einige Buchungen haben keinen Wert in Hauswährung. Wähle eine Währung.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Versuche es erneut oder wende dich an den Support.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf deine Änderungen, bevor du gehst.",
    },
  },
};
