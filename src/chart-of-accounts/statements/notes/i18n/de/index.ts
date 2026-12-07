import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Anhang & Ergebnisverwendung",
  titleShort: "Anhang",
  description:
    "Automatisch befüllter Entwurf für Anhang und Ergebnisverwendung aus gebuchten Hauptbuchsalden, Anlagevermögen, Eigenkapitalspiegel und Steuerkonfiguration.",
  saveTitle: "Anhang-Entwurf speichern",
  saveTitleShort: "Anhang speichern",
  saveDescription:
    "Bilanzierungs- und Bewertungsmethoden, Eventualverbindlichkeiten und Ergebnisverwendungsvorschlag zur Prüfung und Beschlussfassung erfassen.",
  status: {
    draft: "Entwurf",
    reviewed: "Geprüft",
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Unternehmen, für das der Anhang erstellt wird",
      placeholder: "Unternehmen auswählen",
    },
    fiscalYear: {
      label: "Geschäftsjahr",
      description: "Geschäftsjahr für Anhang und Ergebnisverwendung",
      placeholder: "2026",
    },
    currency: {
      label: "Währung",
      placeholder: "Automatisch",
    },
    status: {
      label: "Entwurfsstatus",
      description: "Prüfstatus des Anhang-Entwurfs",
    },
    expectedRevision: {
      label: "Erwartete Revision",
    },
    accountingPoliciesSummary: {
      label: "Bilanzierungs- und Bewertungsmethoden",
      description:
        "Rechnungslegungsgrundsätze, Bewertungsverfahren, Abschreibungsmethoden und Umsatzrealisierung",
      placeholder:
        "Bewertungsgrundsätze, Abschreibungsmethoden, Vorratsbewertung und Währungsumrechnung beschreiben...",
    },
    goingConcernNote: {
      label: "Fortführungsprognose (Going Concern)",
      description:
        "Beurteilung der Unternehmensfortführung durch die Geschäftsführung",
      placeholder:
        "Bestätigen Sie die Fortführungsannahme und nennen Sie ggf. wesentliche Unsicherheiten...",
    },
    subsequentEventsNote: {
      label: "Ereignisse nach dem Bilanzstichtag",
      description:
        "Wesentliche wertaufhellende oder wertbegründende Ereignisse nach Abschlussstichtag",
      placeholder:
        "Wesentliche Ereignisse zwischen Geschäftsjahresende und Aufstellungsdatum dokumentieren...",
    },
    contingentLiabilitiesNote: {
      label: "Eventualverbindlichkeiten & außerbilanzielle Verpflichtungen",
      description:
        "Bürgschaften, Rechtsstreitigkeiten, Leasingverpflichtungen oder Sicherheiten",
      placeholder:
        "Bürgschaften, Pfandrechte, laufende Verfahren oder sonstige Verpflichtungen angeben...",
    },
    profitDispositionResolution: {
      label: "Ergebnisverwendungsvorschlag (Konto 431)",
      description:
        "Vorgeschlagene Verwendung des Jahresergebnisses für Rücklagen, Gewinnvortrag, Dividenden oder Verlustdeckung",
    },
  },
  response: {
    disclaimer: "Gesetzlicher Hinweis",
    entity: "Unternehmensdaten",
    governance: "Perioden & Governance",
    keyBalances: "Wesentliche Bilanz- und GuV-Positionen",
    fixedAssets: "Anlagenspiegel",
    equitySummary: "Eigenkapitalentwicklung",
    persistedNote: "Gespeicherter Entwurf",
    markdownExport: "Markdown-Entwurf",
    jsonExport: "JSON-Entwurfspaket",
    id: "Anhang-ID",
    companyId: "Unternehmens-ID",
    fiscalYear: "Geschäftsjahr",
    status: "Status",
    revision: "Revision",
    updatedAt: "Zuletzt aktualisiert",
  },
  widget: {
    selectCompany:
      "Wählen Sie ein Unternehmen aus, um Anhang und Ergebnisverwendung zusammenzustellen.",
    back: "Zurück",
    editNotes: "Anhang & Verwendung bearbeiten",
    openEquityChanges: "Eigenkapitalspiegel öffnen",
    openStatements: "Gesetzliche Abschlüsse",
    downloadMarkdown: "Markdown herunterladen",
    copyMarkdown: "Markdown kopieren",
    copiedMarkdown: "Markdown kopiert",
    downloadJson: "JSON herunterladen",
    copyJson: "JSON kopieren",
    copiedJson: "JSON kopiert",
    copyFailed: "Kopieren fehlgeschlagen. Bitte erneut versuchen.",
    disclaimerTitle: "Anhang-Entwurf — vorbehaltlich Prüfung & Genehmigung",
    disclaimerBody:
      "Draft financial statement notes and profit-disposition schedule generated for accountant review and competent-body approval. Not a certified statutory filing.",
    sectionEntity: "1. Unternehmensangaben & Rechnungslegungsrahmen",
    sectionPolicies: "2. Wesentliche Bilanzierungs- und Bewertungsmethoden",
    sectionBalances: "3. Wesentliche Bilanz- und Ergebnispositionen",
    sectionFixedAssets: "4. Anlagevermögen & kumulierte Abschreibungen",
    sectionEquity: "5. Übersicht Eigenkapitalentwicklung",
    sectionDisposition: "6. Ergebnisverwendungsvorschlag (Konto 431)",
    sectionContingencies:
      "7. Ereignisse nach dem Stichtag & Eventualverbindlichkeiten",
    sectionMarkdownPreview: "Strukturierte Markdown-Entwurfsvorschau",
    companyName: "Firma",
    countryProfile: "Länderprofil",
    framework: "Rechnungslegungsstandard",
    currency: "Berichtswährung",
    fiscalWindow: "Geschäftsjahreszeitraum",
    taxRegime: "Aktives Steuerregime",
    taxId: "Steuernummer",
    registrationNumber: "Registernummer",
    vatNumber: "USt-IdNr.",
    address: "Geschäftsanschrift",
    notRecorded: "Nicht erfasst",
    periodsSummary: "Buchungsperioden",
    periodsValue:
      "{{closed}} geschlossen / {{locked}} gesperrt / {{open}} offen (gesamt {{total}})",
    draftEntries: "Nicht gebuchte Entwürfe",
    governanceWarning:
      "Offene Punkte vor Abschluss prüfen: {{openPeriods}} offene Periode(n), {{drafts}} nicht gebuchte Entwürfe.",
    cashAndBank: "Kasse & Bank",
    accountsReceivable: "Forderungen",
    inventory: "Vorräte",
    fixedAssetsNet: "Anlagevermögen (netto)",
    accountsPayable: "Verbindlichkeiten (LuL)",
    totalDebt: "Kurz- & langfristige Darlehen",
    totalAssets: "Bilanzsumme Aktiva",
    totalLiabilities: "Verbindlichkeiten gesamt",
    totalEquity: "Eigenkapital gesamt",
    totalRevenue: "Umsatzerlöse / Erträge",
    totalExpenses: "Aufwendungen gesamt",
    netIncome: "Jahresergebnis",
    assetRegisterCount: "Erfasste Anlagen",
    assetRegisterActive: "Aktiv / in Nutzung",
    assetRegisterRetired: "Ausgeschieden",
    registerGross: "Anlagenregister Anschaffungskosten",
    registerAccumDepr: "Anlagenregister kum. Abschreibungen",
    registerNetBook: "Anlagenregister Restbuchwert",
    glGross: "Hauptbuch Anlagevermögen brutto",
    glAccumDepr: "Hauptbuch kum. Abschreibungen",
    glNetBook: "Hauptbuch Anlagevermögen netto",
    openingEquity: "Eigenkapital Anfang",
    capitalMovements: "Kapitalbewegungen",
    dividendsDistributions: "Dividenden & Ausschüttungen",
    reserveMovements: "Rücklagen & Anpassungen",
    closingEquity: "Eigenkapital Ende",
    reconciled: "Abgestimmt",
    discrepancy: "Differenz",
    resolutionDate: "Beschlussdatum",
    competentBody: "Zuständiges Organ",
    netResult: "Zu verteilendes Ergebnis",
    toLegalReserve: "Zuführung gesetzliche Rücklage",
    toRetainedEarnings: "Einstellung in Gewinnvortrag",
    toDividends: "Ausschüttung / Dividenden",
    toLossCoverage: "Verlustabdeckung Vorjahre",
    dispositionNotes: "Beschlusshinweise",
    allocatedTotal: "Verteilte Summe",
    allocationDifference: "Unverteilte Differenz",
    allocationBalanced: "Verteilung ausgeglichen",
    allocationUnbalanced: "Verteilung stimmt nicht mit Ergebnis überein",
    noDispositionYet:
      "Für dieses Geschäftsjahr wurde noch kein Ergebnisverwendungsvorschlag erfasst.",
    noPolicyRecorded:
      "Noch keine Bilanzierungsmethoden erfasst. Klicken Sie auf Bearbeiten, um Angaben zu hinterlegen.",
    noGoingConcernRecorded: "Noch keine Fortführungsprognose hinterlegt.",
    noSubsequentEvents: "Keine Ereignisse nach dem Bilanzstichtag angegeben.",
    noContingentLiabilities: "Keine Eventualverbindlichkeiten angegeben.",
    includeDisposition: "Ergebnisverwendungsvorschlag einbeziehen",
    saveDraft: "Entwurf speichern",
    savedBanner:
      "Anhang-Entwurf gespeichert (Revision {{revision}}). Es wurden keine Buchungen erzeugt.",
    revisionLabel: "Revision #{{revision}}",
    unsavedDraft: "Nicht gespeicherter automatischer Entwurf",
  },
  tags: {
    ledger: "Hauptbuch",
    statements: "Abschlüsse",
    notes: "Anhang & Verwendung",
  },
  errors: {
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Anmeldung erforderlich für den Zugriff auf den Anhang.",
    },
    validation: {
      title: "Ungültige Parameter",
      description:
        "Prüfen Sie Unternehmen, Geschäftsjahr und Verteilungsbeträge.",
    },
    dispositionUnbalanced:
      "Die Summe der Ergebnisverwendung muss exakt dem Jahresergebnis entsprechen.",
    staleRevision:
      "Dieser Anhang wurde zwischenzeitlich geändert. Bitte neu laden.",
    forbidden: {
      title: "Zugriff verweigert",
      description: "Keine ausreichende Berechtigung für diesen Anhang.",
    },
    server: {
      title: "Anhang konnte nicht verarbeitet werden",
      description: "Unerwarteter Fehler beim Zusammenstellen oder Speichern.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Gemischte Währungen im Hauptbuch oder veraltete Revisionsnummer.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar.",
    },
    notFound: {
      title: "Unternehmen nicht gefunden",
      description: "Das angeforderte Unternehmen wurde nicht gefunden.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es liegen ungespeicherte Änderungen vor.",
    },
  },
  success: {
    loadedTitle: "Anhang-Entwurf erstellt",
    loadedDescription:
      "Anhang und Aufstellungen aus Hauptbuch und Anlagenregister zusammengestellt.",
    savedTitle: "Anhang-Entwurf gespeichert",
    savedDescription:
      "Anhang und Ergebnisverwendungsvorschlag zur Prüfung gespeichert.",
  },
};
