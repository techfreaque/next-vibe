import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Buchhaltung",
  tags: {
    ledger: "hauptbuch",
    fx: "fx",
    rates: "wechselkurse",
  },
  fields: {
    companyId: "Unternehmen",
    baseCurrency: "1 Einheit von",
    quoteCurrency: "Kostet in",
    rate: "Wechselkurs",
    rateDate: "Datum",
    source: "Quelle",
    asOfDate: "Bewerten zum",
    dryRun: "Nur Vorschau",
    postReversalNextDay: "Am nächsten Tag automatisch zurückbuchen",
    currency: "Währung",
    limit: "Max. Einträge",
  },
  list: {
    title: "Wechselkurse",
    titleShort: "Wechselkurse",
    description:
      "Rechne Fremdwährungen in deine Buchungswährung um. Die Europäische Zentralbank veröffentlicht an jedem Arbeitstag neue Kurse.",
    syncEcbAction: "Heutige Kurse holen",
    setManualAction: "Kurs eingeben",
    revalueAction: "Offene Beträge zum Stichtag bewerten",
    empty: "Noch keine Wechselkurse",
    countLabel: "Gespeicherte Kurse",
    latestDate: "Letztes Kursdatum",
    sourceEcb: "Zentralbank",
    sourceManual: "Selbst eingegeben",
    success: "Wechselkurse geladen",
  },
  set: {
    title: "Wechselkurs eingeben",
    description:
      "Dein Kurs gilt für dieses Unternehmen am gewählten Tag und hat Vorrang vor dem Kurs der Europäischen Zentralbank.",
    action: "Kurs speichern",
    success: "Wechselkurs gespeichert",
    reads: "1 {{base}} = {{rate}} {{quote}}",
  },
  sync: {
    title: "Heutige Wechselkurse holen",
    description: "Lädt die neuesten Euro-Kurse der Europäischen Zentralbank.",
    action: "Kurse holen",
    success: "Wechselkurse geladen",
    upsertedCount: "Aktualisierte Kurse",
  },
  revaluation: {
    title: "Offene Beträge in Fremdwährung bewerten",
    description:
      "Zum Periodenende werden offene Rechnungen und Bankguthaben in Fremdwährung zum Tageskurs bewertet. Gewinn oder Verlust wird gebucht.",
    action: "FX-Bewertung ausführen",
    previewAction: "Vorschau berechnen",
    postAction: "Differenz buchen",
    success: "Fremdwährungsbewertung abgeschlossen",
    noAdjustments: "In Fremdwährung ist nichts offen.",
    functionalCurrency: "Deine Währung",
    totalUnrealized: "Kursgewinn oder Kursverlust",
    journalEntryId: "Bewertungsbuchung",
    reversalEntryId: "Stornobuchung Folgetag",
    missingRates: "Kein Kurs gefunden für",
    account: "Konto",
    foreignBalance: "Originalbestand",
    carryingFunctional: "Wert in den Büchern",
    closingRate: "Kurs an dem Tag",
    revaluedFunctional: "Neuer Wert",
    unrealizedDelta: "Differenz",
    previewBanner: "Noch nicht gebucht",
    postedBanner: "Die Differenz ist gebucht",
    parametersSection: "Stichtag",
    openJournal: "Buchungssatz öffnen",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Währungscodes, Datum und Wechselkurs prüfen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Für Wechselkurse und FX-Bewertungen bitte anmelden.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Für diese Aktion sind Buchhaltungsrechte erforderlich.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Unternehmen oder Kursdaten wurden nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description: "Offene Buchungsperiode oder benötigte FX-Konten fehlen.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der EZB-Wechselkursfeed konnte nicht erreicht werden.",
    },
    server: {
      title: "Serverfehler",
      description: "Unerwarteter Fehler bei der FX-Verarbeitung.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es liegen ungespeicherte Änderungen vor.",
    },
  },
};
