import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    progress: "Bisher zugeordnete Bankumsätze",
    total: "Alle Bankumsätze",
    matched: "Zugeordnete Bankumsätze",
    open: "Nicht zugeordnete Bankumsätze",
  },
  workList: {
    start: "Umsätze prüfen ({{count}})",
    process: "Prüfen oder buchen",
    accepted: "Übernommen: {{count}}",
    overview: "{{open}} offen · {{done}} zugeordnet · {{total}} insgesamt",
    check: "Prüfen",
    none: "Noch kein Treffer",
    maybe: "Könnte passen: {{target}}",
    suggestion: "Vorgeschlagene Zuordnung",
    accept: "Übernehmen",
    acceptMany: "{{count}} Vorschläge übernehmen",
    review: "Vorschlag prüfen",
    reviewDetails: "Zuordnung im Detail ansehen",
    confirmOne:
      "Prüfe den Umsatz und die vorgeschlagene Zuordnung. Wenn die Buchung schon existiert, wird sie verknüpft.",
    confirmSummary:
      "Jeder markierte Umsatz wird mit dem gezeigten Eintrag verknüpft. Was schon gebucht ist, wird nicht noch einmal gebucht. Entferne den Haken, wo es nicht passt. Du kannst es direkt danach rückgängig machen.",
    partial:
      "{{count}} übernommen. {{remaining}} haben sich geändert und müssen geprüft werden.",
    target: {
      journal_line: "Vorhandener Eintrag: {{target}}",
      invoice: "Zahlung für Rechnung {{target}}",
      bill: "Zahlung für Lieferantenrechnung {{target}}",
    },
  },
  adjustment: {
    confirmHint:
      "Bestätige den Abgleich, um den Bankumsatz zu verknüpfen und die angegebenen Korrekturen zu buchen.",
    autoMatch: "Bestätigte Lieferantenzahlungen automatisch abgleichen",
    autoMatched: "Automatisch zugeordnet",
    followup: "Bankumsatz weiterbearbeiten",
    followupHint:
      "Prüfe den vorläufigen Rechnungsentwurf oder löse eine bestätigte Zuordnung.",
    vendor: "Lieferant",
    expenseAccount: "Aufwandskonto",
    reversalDate: "Stornodatum (JJJJ-MM-TT)",
    reason: "Grund für die Aufhebung",
    openDraft: "Lieferantenrechnung öffnen",
    settings: "Regeln für die Zuordnung",
    settingsHint:
      "Lege fest, wann ein Bankumsatz und eine Rechnung als dieselbe Zahlung gelten.",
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
      "Prüfe Währungspaar, Grenzen und aktive Konten dieses Unternehmens.",
    description: "Ausgleichsbuchung {{reference}}",
    unavailable:
      "Die Ausgleichsbuchung ist fehlgeschlagen. Prüfe das Datum, die offene Buchungsperiode und die Konten.",
    journal: "Ausgleichsbuchung",
    kind: "Art des Abgleichs",
    fxDifference: "Kursgewinn oder Kursverlust",
    release: "Zuordnung rückgängig machen",
    releaseHint:
      "Löse die Zuordnung und storniere die Ausgleichsbuchung in einer offenen Periode.",
    releaseSuccess: "Bankabgleich aufgehoben",
    draft: "Lieferantenrechnung dazu anlegen",
    draftHint:
      "Nutze den Buchungsbetrag als vorläufigen Nachweis. Ergänze für den Steuerabzug die Originalrechnung.",
    draftReady: "Lieferantenentwurf erstellt",
    confirmDraft: "Vorläufige Lieferantenrechnung erstellen",
    sourceMemo:
      "Kontoauszug {{reference}} als Nachweis. Originalrechnung steht aus.",
    otherCurrency: "Zahlungen in anderer Währung",
    otherCurrencyHint:
      "Nur nötig, wenn du Rechnungen in einer anderen Währung als der deines Kontos bezahlst.",
  },
  statement: {
    textColumnHint:
      "Wähle die Spalte mit dem Zahler oder dem Verwendungszweck. Ohne sie lassen sich Zahlungen keiner Rechnung zuordnen.",
    changeFormat: "Format ändern",
    readAs: "Datei erkannt. Datum oder Betrag falsch?",
    otherFile: "Andere Datei wählen",
    dropHint:
      "Zieh einen Kontoauszug deiner Bank hierher: CSV, CAMT.053, MT940 oder PDF. Das Format wird automatisch erkannt.",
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
      "Die Umsätze könnten sich mit einem anderen Kontoauszug überschneiden. Prüfe die ursprünglichen Bankreferenzen.",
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
      "Das PDF ist geladen. Prüfe vor dem Import in der Vorschau, ob Seiten, Salden und Umsätze vollständig und korrekt sind.",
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
    line: "Bankumsatz",
    transactionId: "Transaktions-ID",
    bookedDate: "Buchungsdatum",
    amount: "Betrag",
    currency: "Währung",
    journalLine: "Buchungszeile",
    entryNumber: "Buchung",
    description: "Beschreibung",
    journalDate: "Buchungsdatum im Journal",
    confirm: "Abgleich bestätigen",
    confirmDescription: "Gespeichert wird erst, wenn hier true steht.",
    imported: "Importiert",
    skipped: "Dubletten übersprungen",
    matchedAt: "Abgeglichen am",
    page: "Seite",
    pageSize: "Zeilen pro Seite",
    visibleTotal: "Passende Umsätze",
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
    matched: "Zugeordnet",
    allLines: "Alle",
    splitMatched: "Aufgeteilt",
    selectAccount: "Konto öffnen",
    csvHelp:
      "Wähle einen Bankexport oder ordne die CSV-Spalten zu. Buchungsdatum und Betrag mit Vorzeichen sind Pflicht.",
    pdfHelp:
      "Der PDF-Import unterstützt mehrseitige Text-PDFs mit Anfangs- und Endsaldo, Auszugszeitraum, Währung und datierten Buchungszeilen.",
    unsupported:
      "Nutze CSV, CAMT.053-XML, MT940-Text oder einen PDF-Kontoauszug mit Text. Gescannte PDFs und Tabellen werden nicht unterstützt.",
    chooseBankAccount: "Wähle ein Bankkonto",
    chooseBankAccountHint:
      "Öffne ein Konto, um die Umsätze zu sehen, die du noch zuordnen musst.",
    chooseScope: "Wähle ein Unternehmen und ein aktives Bankkonto.",
    chooseScopeHint:
      "Wähle oben ein Unternehmen und ein Bankkonto oder verbinde eine Bank, um Kontoauszüge abzurufen.",
    chooseScopeHintImport:
      "Hier ordnest du Kontoumsätze Rechnungen und Belegen zu. Wähle oben das Konto und lade den Kontoauszug deiner Bank als CSV, CAMT.053, MT940 oder PDF hoch.",
    allMatchedTitle: "Alle Auszugszeilen sind zugeordnet",
    allMatchedHint:
      "Alle importierten Umsätze dieses Bankkontos sind abgestimmt. Wechsle zu „Alle“, um die Zuordnungen zu prüfen.",
    showAllLines: "Alle Zeilen anzeigen",
    pickLineTitle: "Bankzeile zur Zuordnung wählen",
    pickLineHint: "Öffne die Bankumsätze und wähle einen offenen Umsatz aus.",
    search: "Suchen",
    searchPlaceholder: "Name, Text, Referenz oder Betrag",
    noMatchedLines: "Keine zugeordneten Umsätze in diesem Auszug",
    noSearchResults: "Keine Bankumsätze für diese Suche",
    downloadPage: "Diese Seite als CSV herunterladen",
    clearSearch: "Suche löschen",
    noAccounts: "Noch kein Bankkonto in der Buchhaltung",
    noAccountsHint:
      "Richte zuerst deine Buchhaltung ein oder füge dort ein Bankkonto hinzu. Danach kannst du einen Kontoauszug importieren.",
    openAccounting: "Buchhaltung öffnen",
    noTransactions: "Noch keine Bankumsätze",
    empty: "Keine offenen Bankzeilen",
    emptyHint: "Importiere einen Kontoauszug, um die Umsätze abzugleichen.",
    review: "Passende Buchungen prüfen",
    noCandidates: "Keine passenden Buchungszeilen",
    noCandidatesHint: "Prüfe Bankkonto, Währung und Betrag der Buchung.",
    alreadyMatched: "Dieser Umsatz ist schon zugeordnet.",
    importShort: "Importieren",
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
        "Wähle ein Unternehmen und ein aktives, bebuchbares Bankkonto in dessen Währung.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfe deine Verbindung und versuch es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich für den Bankabgleich an.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Deine Rolle im Unternehmen erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Bankzeile oder Konto nicht verfügbar",
      description: "Prüfe das Unternehmen und das Bankkonto.",
    },
    server: {
      title: "Bankvorgang fehlgeschlagen",
      description:
        "Versuch es erneut. Bei einem Fehler bleiben die Daten unverändert.",
    },
    unknown: {
      title: "Unerwarteter Bankfehler",
      description: "Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Deine Änderungen stehen noch im Formular.",
    },
    conflict: {
      title: "Konflikt beim Bankabgleich",
      description: "Aktualisiere den Kontoauszug und prüfe die Buchung.",
    },
  },
  balances: {
    overview: "Konten und Summen",
    title: "Salden laut Kontoauszug",
    ledgerComparison: "Abgleich mit dem Hauptbuch",
    period: "Auszugszeitraum",
    allImports: "Alle Auszüge",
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
      "Die Abweichung ist der Banksaldo abzüglich des Hauptbuchsaldos. Weicht schon der Anfangssaldo ab, prüfe frühere Buchungen.",
  },
  check: {
    balanceDetails:
      "Prüfe Datum und Währung im Auszug. Die Saldenprüfung braucht vollständige Buchungstage.",
    balanceMismatch:
      "Anfangssaldo und gebuchte Umsätze ergeben nicht den Endsaldo. Prüfe, ob im Originalauszug Zeilen fehlen oder doppelt vorkommen.",
    balanceOverlap:
      "Der Zeitraum überschneidet sich mit einem geprüften Auszug. Vergleiche vor dem Import die Daten, Salden und Umsätze.",
    balanceContinuity:
      "Endsaldo und nächster Anfangssaldo stimmen nicht überein. Vergleiche beide Auszüge am Übergang.",
    duplicateStatementLines:
      "Im Auszug kommt dieselbe Transaktions-ID mehrfach vor. Prüfe vor dem Import die Quelldatei.",
    pdfFormat: "Lade einen gültigen PDF-Kontoauszug hoch.",
    pdfSize: "Nutze einen PDF-Kontoauszug mit höchstens 4 MB und 100 Seiten.",
    pdfScanned:
      "Unlesbare oder gescannte PDF-Datei: Eine durchsuchbare Textebene ist erforderlich.",
    pdfIncompletePages:
      "Im PDF-Kontoauszug fehlen Seiten. Lade den vollständigen Auszug hoch.",
    pdfUnsupportedLayout:
      "Salden und Umsätze ließen sich in diesem PDF nicht eindeutig erkennen. Prüfe Anfangssaldo, Endsaldo, Buchungsdaten und Beträge mit Vorzeichen.",
    encoding: "Speichere die Datei als UTF-8-CSV.",
    mappingHeader:
      "Wähle das Trennzeichen. Die Kopfzeile braucht mindestens vier benannte Spalten.",
    mapping: "Wähle für jedes Pflichtfeld eine eigene CSV-Spalte.",
    columns: "Zeile {{row}} muss dieselben Spalten wie die Kopfzeile haben.",
    value: "Zeile {{row}} enthält einen ungültigen Wert im Feld {{field}}.",
    size: "Nutze eine CSV-Datei mit höchstens 256 KB und 1.000 Datenzeilen.",
    header: "Nutze genau die CSV-Spalten transactionId,date,amount,currency.",
    empty: "Füge mindestens eine Transaktionszeile hinzu.",
    row: "Prüfe in Zeile {{row}} die Transaktions-ID, das Datum, den Betrag mit Vorzeichen und die Währung.",
    duplicate:
      "Zeile {{row}} verwendet dieselbe Transaktions-ID mit abweichenden Daten.",
    storedDuplicate:
      "Eine gespeicherte Zeile nutzt diese Transaktions-ID bereits mit anderen Daten.",
    currency: "Alle Zeilen müssen die Unternehmenswährung verwenden.",
    journalTaken: "Die gewählte Buchungszeile ist bereits zugeordnet.",
    journalMatch:
      "Wähle eine offene Buchungszeile mit demselben Bankkonto, demselben Betrag und derselben Währung.",
    confirmation:
      "Nichts wurde gespeichert. Sende denselben Aufruf noch einmal, mit confirm auf true.",
    splitTotalMismatch:
      "Die Teilbeträge müssen exakt dem Betrag der Bankzeile entsprechen.",
    discountAccount:
      "Konto {{code}} für erhaltene Skonti ist abgeschaltet. Schalte es im Kontenplan ein und ordne die Zeile noch einmal zu.",
    splitMissingRate:
      "Für den {{date}} fehlt der Wechselkurs von {{from}} zu {{to}}. Hinterlege ihn bei den Wechselkursen und teile die Zeile erneut auf.",
    splitTargetInvalid:
      "Prüfe, ob alle Ausgangsrechnungen, Eingangsrechnungen und Konten zum Unternehmen und zur Zahlungsrichtung passen.",
  },
  reconciliation: {
    statusTitle: "Abgleichsstatus",
    accountsTitle: "Status der Bankkonten",
    unmatchedLines: "Offen",
    matchedLines: "Zugeordnet",
    statementNet: "Saldo der Bewegungen im Kontoauszug",
    ledgerBalance: "Buchsaldo",
    difference: "Differenz",
  },
  autoMatch: {
    withDiscount: "{{amount}} Skonto abgezogen",
    blocked: {
      discount:
        "Konto {{code}} für erhaltene Skonti ist abgeschaltet. Schalte es im Kontenplan ein und übernimm dann die Zuordnung.",
      fee: "Konto {{code}} für Bankgebühren ist abgeschaltet. Schalte es im Kontenplan ein und übernimm dann die Zuordnung.",
      gain: "Konto {{code}} für Kursgewinne ist abgeschaltet. Schalte es im Kontenplan ein und übernimm dann die Zuordnung.",
      loss: "Konto {{code}} für Kursverluste ist abgeschaltet. Schalte es im Kontenplan ein und übernimm dann die Zuordnung.",
    },
    undoReason: "Übernommener Vorschlag zurückgenommen",
    undoChanged:
      "Einer dieser Umsätze wurde inzwischen geändert. Es wurde nichts zurückgenommen. Öffne den Umsatz und löse die Zuordnung dort.",
    undone: "Zurückgenommen: {{count}}. Die Umsätze sind wieder offen.",
    undo: "Rückgängig machen",
    title: "Vorgeschlagene Zuordnungen",
    description:
      "Diese Bankumsätze passen eindeutig zu einer Rechnung, Eingangsrechnung oder Buchung. Prüfe die Liste und übernimm dann alle zusammen.",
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
      "Ordne die offenen Umsätze von Hand zu oder erlaube in den Zuordnungsregeln mehr Tage zwischen Rechnung und Zahlung.",
    targets: {
      journal_line: "Buchungszeile",
      invoice: "Rechnung",
      bill: "Eingangsrechnung",
    },
    basis: {
      reference: "Gleicher Verwendungszweck",
      iban: "Gleiche Bankkontonummer",
      amount_date: "Gleicher Betrag, ähnliches Datum",
      fx_tolerance: "Kleine Gebühren- oder Kursdifferenz",
    },
  },
  split: {
    title: "Zahlung aufteilen",
    description:
      "Eine Zahlung für mehrere Rechnungen? Trag ein, welcher Teil wofür war.",
    success: "Die Zahlung ist zugeordnet",
    openAction: "Aufteilen",
    allocations: "Wofür war das Geld?",
    count: "Positionen",
    remaining: "Noch nicht verteilt",
    selectTarget: "Auswählen",
    nothingOpen: "Nichts Offenes da",
    addRow: "Weitere Rechnung oder Konto",
    removeRow: "Entfernen",
    confirmAction: "Zuordnung speichern",
    documentCandidates: "Offene Rechnungen und Belege",
    types: {
      journal_line: "Vorhandene Buchung",
      invoice: "Kundenrechnung",
      bill: "Lieferantenrechnung",
      account: "Konto",
    },
    missing: {
      target: "Wähle in jeder Zeile aus, wofür das Geld war.",
      amount: "Trag in jeder Zeile einen Betrag ein.",
      rest: "{{amount}} sind noch nicht verteilt.",
      tooMuch: "{{amount}} sind zu viel verteilt.",
    },
  },
  import: {
    title: "Kontoauszug importieren",
    description: "Bankbewegungen eines Kontos aus einer Datei übernehmen.",
    success: "Kontoauszug verarbeitet",
  },
  list: {
    title: "Kontoumsätze",
    description:
      "Prüfe die importierten Bankumsätze und gleiche sie mit den Buchungen ab.",
    success: "Bankzeilen geladen",
  },
  candidates: {
    title: "Zahlung prüfen",
    description: "Verknüpfe eine Rechnung oder erfasse die Zahlung ohne Beleg.",
    success: "Passende Buchungen geladen",
  },
  match: {
    title: "Bankabgleich bestätigen",
    description: "Ordne diesen Bankumsatz einer Buchungszeile zu.",
    success: "Bankzeile abgeglichen",
  },
  reconcile: {
    linkDocument: "Mit Rechnung verknüpfen",
    undoBooking: "Buchung rückgängig machen",
    chooseDocument: "Rechnung wählen oder Zahlung aufteilen",
    moreOptions: "Mehr",
    others: "Andere offene Belege zeigen ({{count}})",
    progress: "{{done}} von {{total}} zugeordnet",
    list: "Zu den offenen Zahlungen",
    linkedEntry: "Verknüpfte Buchung",
    moneyIn: "{{amount}} von {{name}} gehören zu {{target}}.",
    moneyOut: "{{amount}} an {{name}} gehören zu {{target}}.",
    linked: "Mit {{target}} verknüpft",
    booked: "Erfasst unter „{{target}}“",
    show: "Ansehen",
    open: "Öffnen",
    openEntry: "Eintrag ansehen",
    linkedTo: "Verknüpft mit Buchung {{entry}}",
    undoHint:
      "Die Zahlung ist danach wieder offen. Ein Eintrag, der dabei entstanden ist, wird mit heutigem Datum rückgängig gemacht.",
    undoReason: "Zahlung versehentlich bearbeitet",
    undone: "Die Zahlung ist wieder offen.",
    linksOnly:
      "Diese Buchung gibt es schon. Beim Bestätigen wird sie nur verknüpft, nichts wird doppelt gebucht.",
    undoOtherDate: "Mit anderem Datum aufheben",
    nextLine: "Nächster Umsatz",
    allDone: "Alle Umsätze dieses Kontos sind zugeordnet.",
    splitWhy:
      "Das lässt sich nicht in einem Schritt zuordnen. Beim Aufteilen steht dieser Treffer schon drin, du ergänzt den Rest.",
    suggested: "Das könnte passen",
    noSuggestionHint:
      "In deiner Buchhaltung gibt es noch keine passende Buchung. Worum ging es bei diesem Umsatz?",
    confirm: "Zuordnung bestätigen",
    skip: "Überspringen",
    otherwise: "Ohne Rechnung oder Beleg",
    backToList: "Zurück zu den Umsätzen",
    undoing: "Zuordnung wird rückgängig gemacht…",
    chooseCategory: "Wähle, wofür die Zahlung war. Dann kannst du sie buchen.",
    suggestedCategory:
      "Der Zahlungstext passt zu dieser Kategorie. Du kannst sie ändern.",
    bookTo: "Wofür war das?",
    book: "Zahlung erfassen",
    private: "Privat ({{account}})",
    createDrawing: "Privat? Konto für Privatentnahmen anlegen",
    ownerDrawings: "Privatentnahmen",
    privateDescription: "Privatentnahme",
    enterKey: "Enter",
    keys: "Tasten: Enter bestätigt, Pfeiltasten wechseln den Treffer, P bucht privat, S teilt auf, N überspringt.",
    reasons: {
      amount: "Gleicher Betrag",
      date: "Datum innerhalb von 3 Tagen",
      counterparty: "Name passt",
      reference: "Referenz im Text",
    },
  },
};
