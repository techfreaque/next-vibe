import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Buchhaltung",
  },
  title: "Buchhaltungs-Übersicht",
  get: {
    title: "Buchhaltungs-Übersicht",
    titleShort: "Übersicht",
    description:
      "Offene Beträge, Liquidität, Gewinn und die aktuelle Buchungsperiode im Überblick.",
    companyId: {
      label: "Unternehmen",
      description: "Unternehmen, für das die Übersicht geladen wird",
    },
    period: "Zeitraum",
    selectCompany: {
      title: "Wählen Sie ein Unternehmen aus, um seine Buchhaltung zu öffnen.",
      message:
        "Wählen Sie oben ein Unternehmen aus, um Salden, laufende Periode und Berichte zu sehen.",
      action: "Unternehmen verwalten",
    },
    setup: {
      title: "Richten Sie Ihre Buchhaltung ein",
      message:
        "Richten Sie die Konten und Steuereinstellungen für Ihr Unternehmen ein, bevor Sie Geschäftsvorfälle erfassen.",
      askAdmin:
        "Bitten Sie eine Person mit Administratorrechten im Unternehmen, die Buchhaltung einzurichten.",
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
      journalEntries: "Buchungsjournal",
      postingReview: "Buchungsprüfung",
      periods: "Perioden",
      supplierEvidence: "Lieferantenbelege",
      profitLoss: "GuV",
      trialBalance: "Probebilanz",
      balanceSheet: "Bilanz",
      receivablesAging: "Offene Forderungen",
      payablesAging: "Offene Verbindlichkeiten",
      vatReturn: "USt-Entwurf & Export",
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
        description: "Sie haben ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Übersicht geladen",
      description: "Buchhaltungsübersicht abgerufen",
    },
  },
};
