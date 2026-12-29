import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Buchhaltung",
  },
  title: "Buchhaltungs-Übersicht",
  get: {
    title: "Buchhaltungs-Übersicht",
    titleShort: "Übersicht",
    description: "Offene Rechnungen, Geldbestand und Gewinn auf einen Blick.",
    companyId: {
      label: "Unternehmen",
      description: "Unternehmen, für das die Übersicht geladen wird",
    },
    period: "Zeitraum",
    selectCompany: {
      title: "Wähle ein Unternehmen, um seine Buchhaltung zu öffnen.",
      message:
        "Wähle oben ein Unternehmen, um seine Zahlen und Berichte zu sehen.",
      action: "Unternehmen verwalten",
    },
    setup: {
      title: "Richte deine Buchhaltung ein",
      message:
        "Richte die Konten und Steuern für dein Unternehmen ein, bevor du Buchungen erfasst.",
      askAdmin:
        "Bitte jemanden mit Administratorrechten, die Buchhaltung einzurichten.",
      action: "Einrichtung starten",
    },
    actions: {
      newExpense: "Ausgabe eintragen",
      newEntry: "Neue Buchung",
      createPeriod: "Periode erstellen",
    },
    groups: {
      daily: "Tagesgeschäft & Prüfung",
      reports: "Finanzberichte",
      setup: "Einrichtung & Export",
    },
    links: {
      bills: "Eingangsrechnungen",
      invoices: "Rechnungen",
      bank: "Bankabgleich",
      journalEntries: "Buchungssätze",
      postingReview: "Buchungsprüfung",
      periods: "Perioden",
      supplierEvidence: "Lieferantenbelege",
      profitLoss: "Gewinn und Verlust",
      trialBalance: "Probebilanz",
      balanceSheet: "Bilanz",
      receivablesAging: "Offene Forderungen",
      payablesAging: "Offene Verbindlichkeiten",
      vatReturn: "Umsatzsteuer vorbereiten und exportieren",
      taxReport: "Steuerauswertung",
      statutoryStatements: "Jahresabschluss (Entwurf)",
      journalExport: "Journal-Export",
      chartOfAccounts: "Kontenplan",
      exchangeRates: "Wechselkurse",
      companies: "Unternehmen",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Anmeldung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Eingaben prüfen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Kein Zugriff auf dieses Unternehmen",
      },
      server: {
        title: "Serverfehler",
        description: "Übersicht konnte nicht geladen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Unternehmen nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Übersicht geladen",
      description: "Buchhaltungsübersicht abgerufen",
    },
  },
};
