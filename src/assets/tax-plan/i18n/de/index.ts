import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Anlagevermögen",
    taxPlan: "Steuerliche Abschreibung",
  },
  method: {
    STRAIGHT_LINE: "Linear",
    ACCELERATED: "Beschleunigt (SK §28)",
  },
  group: {
    GROUP_0: "Gruppe 0 (2 Jahre)",
    GROUP_1: "Gruppe 1 (4 Jahre)",
    GROUP_2: "Gruppe 2 (6 Jahre)",
    GROUP_3: "Gruppe 3 (8 Jahre)",
    GROUP_4: "Gruppe 4 (12 Jahre)",
    GROUP_5: "Gruppe 5 (20 Jahre)",
    GROUP_6: "Gruppe 6 (40 Jahre)",
    CUSTOM: "Individuelle Nutzungsdauer",
  },
  country: {
    SK: "Slowakei (Gesetz 595/2003)",
    DE: "Deutschland (EStG / AfA)",
    AT: "Österreich (EStG)",
    XX: "Allgemein linear",
  },
  bookSource: {
    POSTED: "Gebuchte Hauptbuch-AfA",
    BOOK_PLAN: "Handelsrechtlicher Plan",
    NONE: "Keine handelsrechtliche AfA",
  },
  adjustment: {
    ADD_BACK: "Hinzurechnung (Steuerbasis)",
    DEDUCTION: "Abzug (Steuerbasis)",
    NEUTRAL: "Keine Differenz",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW:
      "Entwurf zur Prüfung durch die Steuerberatung",
    ACTIVE: "Aktiv",
    INTERRUPTED: "Unterbrochen",
    UNCONFIGURED: "Nicht konfiguriert",
  },
  fields: {
    companyId: "Unternehmen",
    assetId: "Anlagegut",
    fiscalYear: "Geschäftsjahr",
    countryProfile: "Länderprofil",
    taxGroup: "Steuerliche Abschreibungsgruppe",
    usefulLifeYears: "Nutzungsdauer (Jahre)",
    taxMethod: "Steuerliche Methode",
    taxCostBasisCents: "Steuerliche Bemessungsgrundlage (Cent)",
    taxStartYear: "Startjahr",
    taxStartMonth: "Startmonat (1–12)",
    interruptedYears: "Unterbrochene Jahre",
    notes: "Hinweise",
    verificationStatus: "Prüfstatus",
    disclaimer: "Gesetzlicher Hinweis",
    reconciliationSummary: "Überleitungsübersicht",
    assets: "Anlagegüter",
    schedule: "Steuerlicher Plan",
    taxCostBasis: "Steuerliche Bemessungsgrundlage",
  },
  placeholders: {
    interruptedYears: "Jahre mit Komma trennen (z. B. 2027, 2028)",
    notes: "Nachweis zur Einstufung, Gruppenreferenz oder Prüfhinweis",
  },
  list: {
    title: "Steuerliche Abschreibung & Handels-/Steuerbilanz-Abgleich",
    titleShort: "Steuer-AfA",
    description:
      "Länderspezifische steuerliche Abschreibungspläne, Unterbrechungen und jährliche Überleitung.",
    success: "Steuerliche Abschreibungspläne geladen",
    back: "Zurück",
    configureAction: "Steuerprofil konfigurieren",
    lifecycleAction: "Lebenszyklus-Buchungen",
    disclaimerTitle: "Freigabe durch Buchhalter erforderlich",
    reconciliationTitle: "Jährlicher Handels- vs. Steuerabgleich",
    scheduleTitle: "Jährlicher steuerlicher Abschreibungsplan",
    selectAssetPrompt:
      "Wähle eine Anlage, um ihren jährlichen Steuerplan zu sehen.",
    emptyTitle: "Keine Anlagegüter in diesem Unternehmen",
    emptyDescription:
      "Lege zuerst die Anlagen an und richte dann ihre Steuerprofile ein.",
    noProfileYet:
      "Für dieses Anlagegut wurde noch kein Steuerprofil hinterlegt.",
    metrics: {
      totalBook: "Handelsrechtliche AfA",
      totalTax: "Steuerliche AfA",
      netDelta: "Differenz Handel − Steuer",
      configured: "Anlagen mit Steuerplan",
      allAssets: "Anlagen insgesamt: {{count}}",
    },
    columns: {
      asset: "Anlagegut",
      profile: "Gruppe & Methode",
      bookCharge: "Handels-AfA",
      taxCharge: "Steuer-AfA",
      delta: "Differenz",
      adjustment: "Steuerwirkung",
      actions: "Aktionen",
    },
    scheduleColumns: {
      year: "Jahr",
      activeYear: "Aktives Jahr",
      openingValue: "Anfangswert",
      improvement: "Techn. Aufwertung",
      taxCharge: "Steuer-AfA",
      accumulated: "Kumuliert",
      closingValue: "Restwert",
      status: "Status",
    },
  },
  configure: {
    title: "Steuerliches Abschreibungsprofil konfigurieren",
    titleShort: "Steuerprofil",
    description:
      "Gesetzliche Gruppe, Methode, Bemessungsgrundlage, Startzeitraum und optionale Unterbrechungsjahre festlegen.",
    success: "Steuerprofil gespeichert",
    submitAction: "Steuerprofil speichern",
    viewListAction: "Überleitung anzeigen",
    previewTitle: "Deterministische Planvorschau",
    savedTitle: "Gespeichertes Steuerprofil",
    interruptedYearsHelp:
      "Jahre zur Unterbrechung mit Komma trennen (Jahr 1 darf nicht unterbrochen werden).",
  },
  errors: {
    validation: {
      title: "Ungültiges Steuerprofil",
      description:
        "Prüfe das Länderprofil, die Gruppe, die Methode, den Startzeitraum und die Jahre, in denen die Abschreibung aussetzt.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melde dich an, um steuerliche Abschreibungspläne zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Für die Konfiguration von Steuerprofilen ist die Rolle Buchhalter erforderlich.",
    },
    notFound: {
      title: "Anlagegut nicht gefunden",
      description:
        "Das gewählte Anlagegut wurde in diesem Unternehmen nicht gefunden.",
    },
    conflict: {
      title: "Konfigurationskonflikt",
      description:
        "Das Steuerprofil konnte wegen eines Konflikts nicht aktualisiert werden.",
    },
    server: {
      title: "Fehler im Steuerplan",
      description:
        "Der steuerliche Abschreibungsplan konnte derzeit nicht berechnet oder gespeichert werden.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuch es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es liegen ungespeicherte Änderungen am Steuerprofil vor.",
    },
    invalidCostBasis: "Gib einen Betrag über 0 ein.",
    invalidStartYear: "Das Startjahr muss zwischen 1900 und 2999 liegen.",
    invalidStartMonth: "Der Startmonat muss zwischen 1 und 12 liegen.",
    invalidUsefulLife:
      "Die Nutzungsdauer muss eine Ganzzahl zwischen 1 und 100 Jahren sein.",
    statutoryLifeMismatch:
      "Die Nutzungsdauer muss der gesetzlichen slowakischen Abschreibungsgruppe entsprechen.",
    acceleratedNotEligible:
      "Beschleunigte steuerliche Abschreibung ist nur für slowakische Gruppen 2 und 3 zulässig (Gesetz 595/2003 §28).",
    interruptionYearOneForbidden:
      "Die steuerliche Abschreibung darf im ersten Jahr der Inbetriebnahme nicht unterbrochen werden.",
    interruptionBeforeStart:
      "Unterbrochene Jahre dürfen nicht vor dem Startjahr liegen.",
    invalidInterruptedYear:
      "Unterbrochene Jahre müssen gültige Kalenderjahre sein.",
  },
};
