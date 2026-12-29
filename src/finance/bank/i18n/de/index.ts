import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  workList: {
    start: "Einzeln durchgehen ({{count}})",
    accepted: "Übernommen: {{count}}",
    overview: "{{open}} noch zuzuordnen, {{done}} von {{total}} erledigt",
    check: "Prüfen",
    none: "Noch keine Zuordnung gefunden",
    suggestion: "Vorgeschlagene Zuordnung",
    accept: "Übernehmen",
    acceptMany: "{{count}} Vorschläge übernehmen",
    confirmSummary:
      "Angehakte Zahlungen werden wie gezeigt gebucht. Nehmen Sie den Haken bei allem weg, was nicht stimmt. Danach können Sie es sofort wieder rückgängig machen.",
    partial:
      "{{count}} übernommen. {{remaining}} haben sich geändert und müssen geprüft werden.",
    target: {
      journal_line: "Schon gebucht: {{target}}",
      invoice: "Zahlung für Rechnung {{target}}",
      bill: "Zahlung für Lieferantenrechnung {{target}}",
    },
  },
  adjustment: {
    confirmHint:
      "Bestätigen Sie den Abgleich, um die Bankbuchung zu verknüpfen und die angegebenen Korrekturen zu buchen.",
    autoMatch: "Bestätigte Lieferantenzahlungen automatisch abgleichen",
    autoMatched: "Automatisch zugeordnet",
    followup: "Bankumsatz weiterbearbeiten",
    followupHint:
      "Prüfen Sie den vorläufigen Rechnungsentwurf oder lösen Sie eine bestätigte Zuordnung.",
    vendor: "Lieferant",
    expenseAccount: "Aufwandskonto",
    reversalDate: "Stornodatum (JJJJ-MM-TT)",
    reason: "Grund für die Aufhebung",
    openDraft: "Lieferantenrechnung öffnen",
    settings: "Regeln für die Zuordnung",
    settingsHint:
      "Legen Sie fest, wann ein Bankumsatz und eine Rechnung als dieselbe Zahlung gelten.",
    settingsSaved: "Regeln gespeichert",
    save: "Einstellungen speichern",
    foreignCurrency: "Währung der Rechnungen",
    absTolerance: "Größte Abweichung als Betrag",
    bpsTolerance: "Größte Abweichung in Hundertstel Prozent (100 = 1 %)",
    days: "Tage zwischen Rechnung und Zahlung",
    gainAccount: "Kursgewinne buchen auf",
    lossAccount: "Kursverluste buchen auf",
    feeAccount: "Bankgebühren buchen auf",
    invalidSettings:
      "Prüfen Sie Währungspaar, Grenzen und aktive Konten dieses Unternehmens.",
    description: "Ausgleichsbuchung {{reference}}",
    unavailable:
      "Die Ausgleichsbuchung war nicht möglich. Prüfen Sie Datum, offene Periode und Konten.",
    journal: "Ausgleichsbuchung",
    kind: "Art des Abgleichs",
    fxDifference: "Kursgewinn oder Kursverlust",
    release: "Bankabgleich aufheben",
    releaseHint:
      "Lösen Sie die Zuordnung und stornieren Sie die Ausgleichsbuchung in einer offenen Periode.",
    releaseSuccess: "Bankabgleich aufgehoben",
    draft: "Lieferantenrechnung dazu anlegen",
    draftHint:
      "Verwenden Sie den Buchungsbetrag als vorläufigen Nachweis. Ergänzen Sie für den Steuerabzug die Originalrechnung.",
    draftReady: "Lieferantenentwurf erstellt",
    confirmDraft: "Vorläufige Lieferantenrechnung erstellen",
    sourceMemo:
      "Kontoauszug {{reference}} als Nachweis. Originalrechnung steht aus.",
    otherCurrency: "Zahlungen in anderer Währung",
    otherCurrencyHint:
      "Nur nötig, wenn Rechnungen in einer Währung bezahlt werden, die Ihr Konto nicht hat.",
  },
  statement: {
    textColumnHint:
      "Wählen Sie die Spalte mit Zahler oder Verwendungszweck. Ohne sie lassen sich Zahlungen keiner Rechnung zuordnen.",
    changeFormat: "Format ändern",
    readAs: "Datei erkannt. Datum oder Betrag falsch?",
    otherFile: "Andere Datei wählen",
    dropHint:
      "Kontoauszug hier ablegen: CSV, CAMT.053, MT940 oder PDF von Ihrer Bank. Das Format wird automatisch erkannt.",
    projected: "Bereit zum Import",
    localPreview:
      "Die Dateivorschau zeigt Datum und Betrag vor der Datenschutzprüfung.",
    screenedOut: "Datenschutzfilter",
    screenedOutCount:
      "Die Datenschutzprüfung hat {{count}} Zeilen vom Bankbuch ausgeschlossen.",
    format: "Kontoauszugsformat",
    mapping: "Auszugsspalten zuordnen",
    preview: "Import prüfen",
    previewSuccess: "Importvorschau",
    invalid:
      "Der Auszug konnte im gewählten Format nicht gelesen werden (Zeile {{row}}).",
    decimal: "Dezimaltrennzeichen",
    dotDecimal: "Dezimalpunkt",
    commaDecimal: "Dezimalkomma",
    unmapped: "Keine Spalte",
    overlap:
      "Mögliche Überschneidung mit einem anderen Kontoauszug. Prüfen Sie die ursprünglichen Bankreferenzen.",
    columns: {
      counterpartyIban: "IBAN des Zahlungspartners",
      id: "Bankreferenz",
      date: "Buchungsdatum",
      valueDate: "Wertstellungsdatum",
      amount: "Gebuchter Betrag",
      currency: "Buchungswährung",
      nativeAmount: "Originalbetrag",
      nativeCurrency: "Originalwährung",
      feeAmount: "Belegte Gebühr",
      feeCurrency: "Gebührenwährung",
      description: "Beschreibung",
      counterparty: "Zahlungspartner",
      status: "Status",
    },
    formats: {
      normalized: "Standard-CSV",
      c24: "C24-CSV",
      revolut: "Revolut Privatkunden-CSV",
      revolutBusiness: "Revolut Business-CSV",
      mapped: "Eigene CSV",
      camt053: "CAMT.053",
      mt940: "MT940",
      pdf: "PDF-Kontoauszug",
    },
    pdfFile: "PDF-Kontoauszug",
    pdfSummary: "Ausgelesener PDF-Kontoauszug",
    pdfPages: "Seiten",
    pdfAccount: "Konto laut Auszug",
    pdfRows: "Ausgelesene Umsätze",
    pdfReadyHint:
      "PDF geladen. Prüfen Sie die ausgelesenen Seiten, Salden und Umsätze in der Vorschau vor dem Import.",
  },
  tags: {
    bank: "Bank",
    reconciliation: "Bankabgleich",
  },
  fields: {
    exactAmount: "Exakter Betrag",
    status: "Status",
    company: "Unternehmen",
    account: "Bankkonto",
    csv: "Kontoauszug",
    line: "Bankzeile",
    transactionId: "Transaktions-ID",
    bookedDate: "Buchungsdatum",
    amount: "Betrag",
    currency: "Währung",
    journalLine: "Buchungszeile",
    entryNumber: "Buchung",
    description: "Beschreibung",
    journalDate: "Buchungsdatum im Journal",
    confirm: "Abgleich bestätigen",
    imported: "Importiert",
    skipped: "Dubletten übersprungen",
    matchedAt: "Abgeglichen am",
    page: "Seite",
    pageSize: "Zeilen pro Seite",
    total: "Gesamt",
  },
  ui: {
    exactMatch: "Exakter Abgleich",
    csvFormat: "Spaltentrennzeichen",
    commaFormat: "Komma",
    semicolonFormat: "Semikolon",
    sameDay: "Gleicher Betrag, gleicher Tag",
    upload: "Kontoauszug auswählen",
    pasteCsv: "Auszugstext einfügen",
    supportedFormat: "Unterstützte Formate",
    mapping: "Spalten zuordnen",
    chooseColumn: "CSV-Spalte auswählen",
    preview: "Vorschau (erste 5 Buchungen)",
    matchRow: "Zuordnen",
    unmatched: "Offen",
    matched: "Abgeglichen",
    allLines: "Alle",
    splitMatched: "Aufgeteilt",
    selectAccount: "Konto öffnen",
    csvHelp:
      "Wählen Sie einen Bankexport oder ordnen Sie die CSV-Spalten zu. Buchungsdatum und Betrag mit Vorzeichen sind Pflicht.",
    pdfHelp:
      "Der PDF-Import unterstützt mehrseitige Text-PDFs mit Anfangs- und Endsaldo, Auszugszeitraum, Währung und datierten Buchungszeilen.",
    unsupported:
      "Verwenden Sie CSV, CAMT.053-XML, MT940-Text oder Text-PDF-Kontoauszüge. Gescannte Bild-PDFs und Tabellen werden nicht unterstützt.",
    chooseScope: "Wählen Sie ein Unternehmen und ein aktives Bankkonto.",
    chooseScopeHint:
      "Wählen Sie oben ein Unternehmen und ein Bankkonto oder verbinden Sie eine Bank für Kontoauszüge.",
    chooseScopeHintImport:
      "Hier sehen Sie die Umsätze eines Bankkontos und ordnen sie Rechnungen und Belegen zu. Wählen Sie oben das Konto und laden Sie einen Kontoauszug Ihrer Bank hoch: CSV, CAMT.053, MT940 oder PDF.",
    allMatchedTitle: "Alle Auszugszeilen sind zugeordnet",
    allMatchedHint:
      "Jede importierte Zeile dieses Bankkontos ist abgestimmt. Wechseln Sie auf Alle, um zugeordnete Buchungen zu prüfen.",
    showAllLines: "Alle Zeilen anzeigen",
    pickLineTitle: "Bankzeile zur Zuordnung wählen",
    pickLineHint:
      "Öffnen Sie die Bankumsätze und wählen Sie einen offenen Umsatz aus.",
    search: "Suchen",
    searchPlaceholder: "Name, Buchungstext, Referenz oder Betrag",
    noMatchedLines: "Keine zugeordneten Umsätze in diesem Auszug",
    noSearchResults: "Keine Bankumsätze für diese Suche",
    downloadPage: "Diese Seite als CSV herunterladen",
    clearSearch: "Suche löschen",
    noAccounts: "Noch kein Bankkonto in der Buchhaltung",
    noAccountsHint:
      "Richten Sie Ihre Buchhaltung ein oder fügen Sie dort ein Bankkonto hinzu. Danach können Sie einen Kontoauszug importieren.",
    openAccounting: "Buchhaltung öffnen",
    noTransactions: "Noch keine Bankumsätze",
    empty: "Keine offenen Bankzeilen",
    emptyHint: "Importieren Sie zum Abgleich einen Kontoauszug.",
    review: "Passende Buchungen prüfen",
    noCandidates: "Keine passenden Buchungszeilen",
    noCandidatesHint: "Prüfen Sie Bankkonto, Währung und Betrag der Buchung.",
    alreadyMatched: "Diese Zeile ist bereits abgeglichen.",
    importAction: "Kontoauszug importieren",
    connectionsAction: "Verbundene Banken",
    listAction: "Bankzeilen anzeigen",
    back: "Zurück",
    previous: "Vorherige",
    next: "Nächste",
    matchAction: "Diese Buchung zuordnen",
    confirmHint:
      "Die Zuordnung dokumentiert die Bestätigung. Sie erzeugt keine Buchung und löst keine Überweisung aus.",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description:
        "Wählen Sie ein Unternehmen und ein aktives, bebuchbares Bankkonto in dessen Währung.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich für den Bankabgleich an.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Ihre Unternehmensrolle erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Bankzeile oder Konto nicht verfügbar",
      description: "Prüfen Sie Unternehmen und Bankkonto.",
    },
    server: {
      title: "Bankvorgang fehlgeschlagen",
      description:
        "Versuchen Sie es erneut. Bei einem Fehler bleiben die Daten unverändert.",
    },
    unknown: {
      title: "Unerwarteter Bankfehler",
      description: "Versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Ihre Änderungen stehen noch im Formular.",
    },
    conflict: {
      title: "Konflikt beim Bankabgleich",
      description:
        "Aktualisieren Sie den Kontoauszug und prüfen Sie die Buchung.",
    },
  },
  balances: {
    title: "Salden laut Kontoauszug",
    ledgerComparison: "Abgleich mit dem Hauptbuch",
    period: "Auszugszeitraum",
    allImports: "Alle importierten Umsätze",
    verified: "Auszugssalden geprüft",
    unverifiedHint:
      "Für diesen Import fehlen geprüfte Anfangs- und Endsalden. Die Umsätze lassen sich trotzdem zuordnen.",
    bankOpening: "Bank zu Beginn",
    ledgerOpening: "Hauptbuch zu Beginn",
    openingDifference: "Abweichung zu Beginn",
    bankClosing: "Bank am Ende",
    ledgerClosing: "Hauptbuch am Ende",
    closingDifference: "Abweichung am Ende",
    openingLedger: "Frühere Buchungen prüfen",
    periodLedger: "Buchungen im Zeitraum prüfen",
    reviewUnmatched: "Offene Bankumsätze prüfen",
    differenceHint:
      "Die Abweichung ist der Banksaldo abzüglich des Hauptbuchsaldos. Weicht schon der Anfangssaldo ab, prüfen Sie frühere Buchungen.",
  },
  check: {
    balanceDetails:
      "Prüfen Sie Datum und Währung im Auszug. Die Saldenprüfung braucht vollständige Buchungstage.",
    balanceMismatch:
      "Anfangssaldo und gebuchte Umsätze ergeben nicht den Endsaldo. Prüfen Sie den Originalauszug auf fehlende oder doppelte Zeilen.",
    balanceOverlap:
      "Der Zeitraum überschneidet sich mit einem geprüften Auszug. Vergleichen Sie vor dem Import Daten, Salden und Umsätze.",
    balanceContinuity:
      "Endsaldo und folgender Anfangssaldo stimmen nicht überein. Prüfen Sie beide Auszüge am Übergang.",
    duplicateStatementLines:
      "Im Auszug kommt dieselbe Transaktions-ID mehrfach vor. Prüfen Sie die Quelldatei vor dem Import.",
    pdfFormat: "Laden Sie eine gültige PDF-Kontoauszugsdatei hoch.",
    pdfSize:
      "Verwenden Sie einen PDF-Kontoauszug mit höchstens 4 MB und 100 Seiten.",
    pdfScanned:
      "Unlesbare oder gescannte PDF-Datei: Eine durchsuchbare Textebene ist erforderlich.",
    pdfIncompletePages:
      "Im PDF-Kontoauszug fehlen eine oder mehrere Seiten. Laden Sie den vollständigen mehrseitigen Auszug hoch.",
    pdfUnsupportedLayout:
      "Salden und Umsätze konnten aus diesem PDF-Layout nicht eindeutig ausgelesen werden. Prüfen Sie Anfangssaldo, Endsaldo, Daten und vorzeichenbehaftete Beträge.",
    encoding: "Speichern Sie die Datei als UTF-8-CSV.",
    mappingHeader:
      "Wählen Sie das Trennzeichen. Die Kopfzeile braucht mindestens vier benannte Spalten.",
    mapping: "Wählen Sie für jedes Pflichtfeld eine eigene CSV-Spalte.",
    columns: "Zeile {{row}} muss dieselben Spalten wie die Kopfzeile haben.",
    value: "Zeile {{row}} enthält einen ungültigen Wert im Feld {{field}}.",
    size: "Verwenden Sie eine CSV mit höchstens 256 KB und 1.000 Datenzeilen.",
    header:
      "Verwenden Sie genau die CSV-Spalten transactionId,date,amount,currency.",
    empty: "Fügen Sie mindestens eine Transaktionszeile hinzu.",
    row: "Prüfen Sie Transaktions-ID, Datum, vorzeichenbehafteten Betrag und Währung in Zeile {{row}}.",
    duplicate:
      "Zeile {{row}} verwendet dieselbe Transaktions-ID mit abweichenden Daten.",
    storedDuplicate:
      "Eine gespeicherte Zeile nutzt diese Transaktions-ID bereits mit anderen Daten.",
    currency: "Alle Zeilen müssen die Unternehmenswährung verwenden.",
    journalTaken: "Die gewählte Buchungszeile ist bereits zugeordnet.",
    journalMatch:
      "Wählen Sie eine offene Buchungszeile für dasselbe Bankkonto, denselben Betrag und dieselbe Währung.",
    confirmation: "Bestätigen Sie den Abgleich vor dem Speichern.",
    splitTotalMismatch:
      "Die Teilbeträge müssen exakt dem Betrag der Bankzeile entsprechen.",
    splitMissingRate:
      "Kein Wechselkurs {{from}} zu {{to}} für den {{date}}. Hinterlegen Sie ihn bei den Wechselkursen und teilen Sie die Zeile dann erneut auf.",
    splitTargetInvalid:
      "Prüfen Sie, ob jede Rechnung, Eingangsrechnung oder jedes Konto zu dieser Firma und Zahlungsrichtung passt.",
  },
  reconciliation: {
    statusTitle: "Abgleichsstatus",
    accountsTitle: "Status der Bankkonten",
    unmatchedLines: "Offen",
    matchedLines: "Abgeglichen",
    statementNet: "Auszugssaldo",
    ledgerBalance: "Buchsaldo",
    difference: "Differenz",
  },
  autoMatch: {
    undoReason: "Übernommener Vorschlag zurückgenommen",
    undoChanged:
      "Einer dieser Umsätze wurde inzwischen geändert. Es wurde nichts zurückgenommen. Öffnen Sie ihn und lösen Sie die Zuordnung dort.",
    undone: "Zurückgenommen: {{count}}. Die Umsätze sind wieder offen.",
    undo: "Rückgängig machen",
    title: "Vorgeschlagene Zuordnungen",
    description:
      "Bankumsätze, die eindeutig zu einer Rechnung, Eingangsrechnung oder Buchung gehören. Prüfen Sie die Liste und übernehmen Sie dann alle auf einmal.",
    success: "Automatischer Abgleich abgeschlossen",
    action: "Auto-Abgleich",
    dryRun: "Nur Vorschau",
    previewAction: "Vorschau prüfen",
    applyAction: "Treffer anwenden",
    previewBanner: "Vorschau: {{count}} eindeutige Treffer gefunden.",
    appliedBanner: "{{count}} Bankzeilen automatisch abgeglichen.",
    skippedHint:
      "{{count}} mehrdeutige Zeilen zur manuellen Prüfung übersprungen.",
    matchedCount: "Abgeglichen",
    invoiceMatches: "Rechnungen",
    billMatches: "Eingangsrechnungen",
    journalMatches: "Buchungen",
    skippedAmbiguous: "Übersprungen",
    items: "Abgeglichene Positionen",
    targetType: "Typ",
    targetLabel: "Ziel",
    basisLabel: "Kriterium",
    emptyTitle: "Keine automatischen Treffer gefunden",
    emptyHint:
      "Ordnen Sie die offenen Umsätze von Hand zu oder erlauben Sie in den Regeln für die Zuordnung mehr Tage zwischen Rechnung und Zahlung.",
    targets: {
      journal_line: "Buchungszeile",
      invoice: "Rechnung",
      bill: "Eingangsrechnung",
    },
    basis: {
      reference: "Gleicher Verwendungszweck",
      iban: "IBAN",
      amount_date: "Gleicher Betrag, ähnliches Datum",
      fx_tolerance: "Kleine Gebühren- oder Kursdifferenz",
    },
  },
  split: {
    title: "Bankzeile aufteilen",
    description:
      "Eine Bankzeile auf mehrere Rechnungen, Eingangsrechnungen, Konten oder Buchungszeilen verteilen.",
    success: "Bankzeile aufgeteilt und abgeglichen",
    openAction: "Aufteilen",
    allocations: "Aufteilungszeilen",
    count: "Positionen",
    remaining: "Restbetrag",
    selectTarget: "Ziel wählen",
    addRow: "Zeile hinzufügen",
    removeRow: "Entfernen",
    confirmAction: "Aufteilung bestätigen",
    documentCandidates: "Offene Rechnungen und Belege",
    types: {
      journal_line: "Buchungszeile",
      invoice: "Offene Rechnung",
      bill: "Offener Beleg",
      account: "Sachkonto",
    },
  },
  import: {
    title: "Kontoauszug importieren",
    description: "Bankbewegungen eines Kontos aus einer Datei übernehmen.",
    success: "Kontoauszug verarbeitet",
  },
  list: {
    title: "Bankumsätze",
    description:
      "Prüfen Sie importierte Bankzeilen und gleichen Sie sie mit gebuchten Einträgen ab.",
    success: "Bankzeilen geladen",
  },
  candidates: {
    title: "Bankumsatz zuordnen",
    description:
      "Bestätigen Sie den Vorschlag oder buchen Sie den Umsatz anders.",
    success: "Passende Buchungen geladen",
  },
  match: {
    title: "Bankabgleich bestätigen",
    description: "Ordnen Sie diese Bankzeile einer gebuchten Zeile zu.",
    success: "Bankzeile abgeglichen",
  },
  reconcile: {
    others: "Andere offene Belege zeigen ({{count}})",
    progress: "{{done}} von {{total}} zugeordnet",
    list: "Alle Umsätze",
    nextLine: "Nächster Umsatz",
    allDone: "Alle Umsätze dieses Kontos sind zugeordnet.",
    suggested: "Bester Treffer zuerst",
    noSuggestionHint: "In Ihren Büchern passt noch nichts dazu. Was war das?",
    confirm: "Zuordnung bestätigen",
    skip: "Überspringen",
    otherwise: "Etwas anderes? Direkt buchen",
    bookTo: "Wofür war das?",
    book: "Buchen",
    private: "Privat ({{account}})",
    createDrawing: "Privat? Konto für Privatentnahmen anlegen",
    ownerDrawings: "Privatentnahmen",
    privateDescription: "Privatentnahme",
    enterKey: "Enter",
    keys: "Tasten: Enter bestätigt, Pfeiltasten wechseln den Treffer, P bucht privat, S teilt auf, N überspringt.",
    reasons: {
      amount: "Gleicher Betrag",
      date: "Datum innerhalb von 3 Tagen",
      counterparty: "Empfänger passt",
      reference: "Referenz im Text",
    },
  },
};
