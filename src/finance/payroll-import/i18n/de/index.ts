import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  statement: {
    exampleFileName: "lohn-beispieltabelle.csv",
    nameColumn: "Name (optional)",
    personColumn: "Personalnummer oder Name",
    columnRequired: "Wähle die Spalte mit dieser Angabe.",
    zeroColumns:
      "Diese Beträge fehlen: {{columns}}. Setze sie nur auf null, wenn sie in der Abrechnung tatsächlich nicht anfallen.",
    acceptZeroColumns:
      "Spalten übernehmen und fehlende Beträge auf null setzen",
    paidRange: "Gib einen Betrag von null bis {{amount}} ein.",
    people: "Kosten pro Person",
    employerCost: "Kosten für deine Firma",
    staffPayment: "An Mitarbeiter auszahlen",
    viewStatement: "Abrechnung ansehen",
    savedSummary:
      "Deine Abrechnung für {{month}} ist gespeichert. Sie enthält {{employees}} Lohnzeilen. Schau dir die Kosten pro Person und die noch offenen Zahlungen an.",
    otherDetails: "Weitere Angaben",
    unreadableFile: "Die Datei ließ sich nicht lesen. Wähle sie erneut aus.",
    viewBank: "Alle Bankumsätze öffnen",
    setupAccounts: "Festlegen, wo der Lohn in deinen Büchern steht",
    postedNext:
      "Der Lohn steht in deinen Büchern. Prüfe bei deiner Bank, was schon überwiesen wurde.",
    reversedNext:
      "Der Eintrag wurde in deinen Büchern aufgehoben. Prüfe Überweisungen, die du schon gemacht hast.",
  },
  payments: {
    open: "Noch zu zahlen",
    paid: "Bezahlt",
    mark: "Als bezahlt markieren",
    options: "Zahlungsoptionen",
    partial: "Bereits gezahlter Betrag",
    record: "Zahlung erfassen",
    linkBank: "Banküberweisung suchen",
    recordLinked: "Verknüpfte Zahlung erfassen",
    bankLinked: "Banküberweisung verknüpft",
    undo: "Zahlung zurücknehmen",
    saved: "Zahlung gespeichert",
    undone: "Zahlungseintrag entfernt",
    conflict:
      "Die Zahlung passt nicht mehr zum offenen Betrag oder die Überweisung ist schon verknüpft. Prüfe die Abrechnung und versuch es erneut.",
    collective: "Sammelzahlungen für Löhne",
    collectiveNote:
      "Sammelzahlungen senken die offene Gesamtsumme. Bei jeder Person stehen die ihr zugeordneten Zahlungen.",
    otherRecipients: "Weitere Empfänger",
    recognised: "Personen in deiner Datei",
    payout: "Auszahlung",
    totalCost: "Gesamtkosten für deine Firma",
    more: "Mehr",
    paymentId: "Zahlungskennung",
    recipient: "Empfänger",
    amountCents: "Betrag in Cent",
    help: "Erfasse erledigte Zahlungen in deiner Monatsabrechnung.",
    missingColumns:
      "Diese Spalten fehlen: {{columns}}. Wähle eine vollständige Datei.",
    reviewColumns: "Fehlende Beträge prüfen",
  },
  tags: {
    finance: "finanzen",
    payroll: "lohnbuchhaltung",
    import: "import",
    reconciliation: "abstimmung",
  },
  disclaimer:
    "Lass die Beträge und die Zuordnung zu deinen Büchern vor der Übernahme von deiner Steuerberatung prüfen.",
  enums: {
    batchStatus: {
      DRAFT: "Geht nicht auf",
      RECONCILED: "Geprüft, noch nicht in der Buchhaltung",
      POSTED: "In der Buchhaltung",
      REVERSED: "Eintrag in der Buchhaltung aufgehoben",
    },
    importFormat: {
      CSV_STANDARD: "Tabellendatei",
      JSON_V1: "Datendatei",
      MANUAL_SUMMARY: "Von Hand eintippen",
    },
    postAction: {
      POST: "Lohn buchen",
      REVERSE: "Eintrag in den Büchern aufheben",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Lohn vor Abzügen",
      EMPLOYER_SOCIAL_EXPENSE: "Sozialversicherung, Anteil deiner Firma",
      EMPLOYER_HEALTH_EXPENSE: "Krankenversicherung, Anteil deiner Firma",
      NET_WAGES_PAYABLE: "An Mitarbeiter auszahlen",
      INCOME_TAX_PAYABLE: "Lohnsteuer ans Finanzamt",
      SOCIAL_FUND_PAYABLE: "An die Sozialversicherung",
      HEALTH_FUND_PAYABLE: "An die Krankenversicherung",
      OTHER_DEDUCTIONS_PAYABLE: "Andere Empfänger laut Abrechnung",
    },
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfe die Angaben zum Lohnimport und versuch es erneut.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um Lohnimporte zu verwalten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Du hast keine Berechtigung für die Lohnimporte dieser Firma.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Der Lohnstapel wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Der Lohnstapel kann in seinem aktuellen Status nicht verarbeitet werden.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist gerade nicht erreichbar. Versuch es erneut.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Beim Verarbeiten des Lohnstapels ist ein unerwarteter Fehler aufgetreten.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description:
        "Speichere oder verwirf deine Änderungen, bevor du die Seite verlässt.",
    },
    invalidDate: "Wähle ein gültiges Datum.",
    invalidReversalDate: "Wähle den Auszahlungstag oder einen späteren Tag.",
    idempotencyConflict:
      "Dieser Idempotenzschlüssel wurde bereits für einen anderen Lohnstapel verwendet.",
    duplicatePayload:
      "Diese Lohnabrechnung ist schon als {{batchNumber}} vorhanden.",
    mappingAccountInvalid:
      "Jedes Lohnkonto muss ein aktives, bebuchbares Konto dieser Firma sein.",
    mappingAccountTypeMismatch:
      "Konto {{account}} hat die falsche Kontoart für diese Lohnposition (Aufwandskonten für Lohnkosten, Verbindlichkeitskonten für Abführungen).",
    mappingMissing: "Wähle zuerst die Zuordnung zur Buchhaltung.",
    mappingOtherDeductionsMissing:
      "Der Stapel enthält sonstige Abzüge, daher muss ein Verbindlichkeitskonto für sonstige Abzüge zugeordnet sein.",
    alreadyPosted: "Diese Lohnabrechnung ist schon gebucht.",
    alreadyReversed: "Dieser Lohnstapel ist bereits storniert.",
    notPosted: "Nur gebuchte Lohnstapel können storniert werden.",
    unbalancedBatch:
      "Die Beträge gehen nicht auf: Der Lohn nach Abzügen muss der Auszahlung entsprechen.",
    periodClosed: "Der Monat dieses Datums ist in den Büchern geschlossen.",
    exchangeRateMissing:
      "Für den Auszahlungstag gibt es keinen Wechselkurs von {{from}} nach {{to}}.",
    postingFailed:
      "Die ausgeglichene Lohnbuchung konnte nicht erstellt oder gebucht werden.",
    reversalFailed: "Die Lohnbuchung konnte nicht storniert werden.",
    bankMatchedEntry:
      "Die Lohnbuchung ist einer Bankumsatzzeile zugeordnet und kann nicht storniert werden.",
    parse: {
      emptyPayload: "Wähle eine Datei aus oder füge den Inhalt ein.",
      invalidHeader:
        "Ordne Namen oder Nummer, Lohn vor Abzügen und Auszahlung den passenden Spalten zu.",
      invalidJson:
        "Die Datendatei ist nicht lesbar. Wähle eine neue Datei oder verwende die Beispieltabelle.",
      invalidRowColumnCount:
        "Zeile {{line}} hat eine andere Spaltenanzahl als die Kopfzeile.",
      invalidEmployeeRef:
        "Zeile {{line}}: Gib den Namen oder die Nummer der Person ein.",
      invalidAmount:
        "Zeile {{line}} enthält einen fehlenden, negativen oder ungültigen Betrag (höchstens 2 Nachkommastellen).",
      noLines: "Gib mindestens eine Person ein.",
      tooManyLines:
        "Ein Lohnstapel darf höchstens 5000 Mitarbeiterzeilen enthalten.",
      totalTooLarge:
        "Eine Stapelsumme überschreitet den unterstützten Höchstbetrag.",
    },
  },
  list: {
    title: "Lohnabrechnungen",
    titleShort: "Lohn",
    description:
      "Hier übernimmst du die Datei deiner Steuerberatung, prüfst die Kosten pro Person und siehst die Beträge für deine Überweisungen.",
    success: {
      title: "Lohnstapel geladen",
      description: "Lohnstapel und Kontenzuordnung wurden geladen.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, deren Lohnstapel angezeigt werden.",
      },
      status: {
        label: "Status",
        description: "Lohnstapel nach Status filtern.",
        placeholder: "Alle Status",
      },
      page: {
        label: "Seite",
        description: "Seitennummer der Stapelliste.",
      },
      pageSize: {
        label: "Einträge pro Seite",
        description: "Anzahl der Stapel pro Seite.",
      },
    },
    response: {
      totalCount: "Stapel gesamt",
      selectedCompanyId: "Ausgewählte Firmen-ID",
      selectedCompanyName: "Firma",
      selectedCompanyCurrency: "Firmenwährung",
      profileStatus: "Status des Länderprofils",
      profileId: "Länderprofil",
      mappingConfigured: "Kontenzuordnung festgelegt",
      disclaimer: "Hinweis",
      legKey: "Buchungszeile",
      accountCode: "Kontonummer",
      accountName: "Kontobezeichnung",
      suggestedAccountCode: "Vorgeschlagenes Konto",
      batchNumber: "Nummer der Abrechnung",
      payrollPeriod: "Abrechnungsmonat",
      payDate: "Auszahlungstag",
      sourceFormat: "Quellformat",
      sourceFileName: "Datei",
      sourceSha256: "Prüfsumme der Datei",
      currency: "Währung",
      employeeCount: "Mitarbeiter",
      totalGross: "Lohn vor Abzügen",
      totalEmployerSocial: "Sozialversicherung, Anteil deiner Firma",
      totalEmployerHealth: "Krankenversicherung, Anteil deiner Firma",
      totalEmployeeSocial: "Arbeitnehmeranteil Sozialversicherung",
      totalEmployeeHealth: "Arbeitnehmeranteil Krankenversicherung",
      totalIncomeTax: "Einbehaltene Lohnsteuer",
      totalOtherDeductions: "Sonstige Abzüge",
      totalNetPayable: "Auszahlung an Mitarbeiter",
      isBalanced: "Prüfung der Beträge",
      discrepancy: "Differenz",
      status: "Status",
      notes: "Notizen",
      createdAt: "Importiert am",
      postedAt: "Gebucht am",
      reversedAt: "Storniert am",
      employeeRef: "Person",
      side: "Seite",
      amount: "Betrag",
    },
    widget: {
      configureAccounts: "Zuordnung zur Buchhaltung",
      importPayroll: "Lohndatei übernehmen",
      disclaimerTitle: "Prüfen lassen",
      profileNotConfiguredTitle:
        "Für dieses Land gibt es keine Kontovorschläge",
      profileNotConfiguredMessage:
        "Wähle die Konten selbst. Alles andere funktioniert gleich.",
      profileDraftTitle: "Die Kontovorschläge sind noch nicht geprüft",
      profileDraftMessage:
        "Lass die Angaben vor dem Buchen von deiner Lohnverrechnung bestätigen.",
      mappingHeading: "Zuordnung zur Buchhaltung",
      mappingSubtitle:
        "Hier steht, wo die Beträge jeder Abrechnung in deinen Büchern landen.",
      mappingEmptyTitle: "Wähle die Zuordnung zur Buchhaltung",
      mappingEmptyMessage:
        "Die Konten werden beim nächsten Lohnimport wieder vorgeschlagen.",
      suggestedLabel: "Vorschlag: {{code}}",
      notMapped: "Nicht gewählt",
      emptyTitle: "Noch keine Lohnabrechnung",
      emptyMessage:
        "Lade die Datei deiner Steuerberatung hoch oder tippe die Lohnzettel ab.",
      balancedYes: "Die Abrechnung geht auf",
      balancedNo: "Die Beträge weichen ab",
      details: "Details",
      postAction: "In die Buchhaltung übernehmen",
      reverseAction: "Eintrag in den Büchern aufheben",
      discrepancyHeading: "Die Beträge gehen nicht auf",
      discrepancyMessage:
        "{{amount}} Differenz. Korrigiere die Datei und lies sie erneut ein.",
      previewHeading: "So stehen die Beträge in deinen Büchern",
      sideDebit: "Links in deinen Büchern",
      sideCredit: "Rechts in deinen Büchern",
      chooseAccounts: "Konten wählen",
    },
  },
  mapping: {
    title: "Zuordnung zur Buchhaltung",
    titleShort: "Zuordnung zur Buchhaltung",
    description:
      "Wähle für jeden Betrag aus, wo er in deinen Büchern stehen soll.",
    success: {
      title: "Konten gespeichert",
      description: "Die Zuordnung zur Buchhaltung-Zuordnung wurde gespeichert.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, für die diese Zuordnung gilt.",
      },
      expenseAccount: {
        description: "Hier erfasst du die Kosten deiner Firma.",
      },
      liabilityAccount: {
        description: "Hier steht, was deine Firma anderen noch schuldet.",
      },
      otherDeductionsAccount: {
        description:
          "Wähle dieses Konto, wenn es in deiner Abrechnung Zahlungen an andere Empfänger gibt.",
      },
    },
    response: {
      saved: "Gespeichert",
      mappingId: "Zuordnungs-ID",
      updatedAt: "Aktualisiert am",
    },
    widget: {
      back: "Zurück",
      submit: "Speichern",
      savedMessage:
        "Die Zuordnung ist gespeichert. Öffne deine Abrechnung und übernimm sie in die Buchhaltung.",
      backToList: "Alle Lohnabrechnungen",
      hint: "Arbeitnehmer- und Arbeitgeberanteil der Sozial- und Krankenversicherung kommen auf dasselbe Konto.",
    },
  },
  import: {
    manual: {
      person: "Person (Name oder Nummer)",
      costCentre: "Kostenstelle (optional)",
      gross: "Lohn vor Abzügen",
      incomeTax: "Lohnsteuer",
      employeeSocial: "Sozialvers., Mitarbeiter",
      employeeHealth: "Krankenvers., Mitarbeiter",
      otherDeductions: "Andere Abzüge",
      netPayable: "Auszahlung nach Abzügen",
      employerSocial: "Sozialvers., Firma",
      employerHealth: "Krankenvers., Firma",
      add: "Person hinzufügen",
      remove: "Person {{number}} entfernen",
    },
    title: "Lohnabrechnung übernehmen",
    titleShort: "Lohndatei übernehmen",
    description:
      "Wähle die Datei deiner Steuerberatung. Prüfe den Monat und den Auszahlungstag und speichere die Abrechnung.",
    success: {
      title: "Lohnstapel importiert",
      description:
        "Der Lohnstapel wurde eingelesen, mit Prüfsumme versehen und gespeichert.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, zu der die Lohnabrechnung gehört.",
      },
      sourceFormat: {
        label: "Wie möchtest du die Daten eingeben?",
        description:
          "Datei hochladen oder einfügen, oder Beträge von Hand eintippen.",
      },
      payrollPeriod: {
        label: "Abrechnungsmonat",
        description: "Der Monat, für den der Lohn gezahlt wird.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Auszahlungstag",
        description:
          "Prüfe den Vorschlag. Trag den Tag ein, an dem du überwiesen hast oder überweisen willst.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Währung",
        description:
          "Lass das Feld frei, wenn du in der Währung deiner Firma zahlst.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Dateiname",
        description: "Damit du die Datei später wiederfindest.",
        placeholder: "lohn-2026-01.csv",
      },
      rawPayload: {
        label: "Oder Inhalt hier einfügen",
        description: "Übernimm ihn so, wie ihn deine Lohnsoftware ausgibt.",
        placeholder: "Dateiinhalt einfügen",
      },
      manualLines: {
        label: "Manuelle Summenzeilen (JSON)",
        description:
          "Liste der Mitarbeiterzeilen, alle Beträge in ganzen Cent.",
      },
      notes: {
        label: "Notizen",
        description: "Optionale interne Notizen zu diesem Stapel.",
        placeholder: "Reguläre Monatsabrechnung",
      },
      idempotencyKey: {
        label: "Idempotenzschlüssel",
        description:
          "Optionaler Schlüssel: Wiederholte Aufrufe liefern denselben Stapel statt eines doppelten Imports.",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "Stapel-ID",
      idempotentReplay: "Wiederholter Aufruf",
    },
    widget: {
      back: "Zurück",
      submit: "Abrechnung speichern",
      reconciledTitle: "Gespeichert. Die Beträge gehen auf.",
      draftTitle: "Gespeichert, aber die Beträge gehen nicht auf",
      resultSummary:
        "{{batchNumber}} · {{status}} · Mitarbeiter: {{employees}} · brutto {{gross}} · netto {{net}}",
      reviewAndPost: "In die Buchhaltung übernehmen",
      backToList: "Alle Lohnabrechnungen",
      insertSample: "Beispiel einsetzen",
      csvHeaderHint:
        "Verwende die Spaltennamen deiner Lohnsoftware. Weitere Spalten kannst du unten zuordnen.",
      mapColumns: "Spalten der Lohnabrechnung zuordnen",
      noColumn: "Keine Spalte ausgewählt",
      sourceColumn: "Spalte {{index}}: {{header}}",
      useColumns: "Spalten übernehmen",
      downloadSample: "Beispieltabelle herunterladen",
      liveBalanced: "Die Beträge gehen auf",
      liveUnbalanced: "Die Beträge gehen nicht auf",
      liveSummary:
        "{{employees}} Lohnzeilen · Vor Abzügen {{gross}} · Auszahlung {{net}} · Unterschied {{discrepancy}}",
      liveInvalid: "Noch nicht vollständig oder nicht lesbar",
      liveInvalidMessage: "Prüfe Zeile {{line}}.",
      chooseFile: "Datei wählen",
      otherFile: "Andere Datei wählen",
      dropHint:
        "Wähle die Tabelle (.csv) oder Datendatei (.json oder .txt) deiner Steuerberatung.",
    },
  },
  post: {
    title: "Lohn buchen",
    titleShort: "Lohn buchen",
    description:
      "Eine Buchung für die ganze Lohnabrechnung. Sie lässt sich wieder aufheben.",
    success: {
      title: "Fertig",
      description: "Die Lohnbuchung wurde gebucht oder storniert.",
    },
    fields: {
      batchId: {
        label: "Lohnstapel",
        description: "Lohnstapel, der gebucht oder storniert wird.",
      },
      action: {
        label: "Was möchtest du tun?",
        description:
          "Übernimm den Lohn in deine Bücher oder hebe den Eintrag wieder auf.",
      },
      idempotencyKey: {
        label: "Idempotenzschlüssel",
        description:
          "Ein Aufruf mit demselben Schlüssel liefert das ursprüngliche Ergebnis, ohne doppelt zu buchen.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Aufheben zum",
        description: "Leer bedeutet: am Auszahlungstag.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Warum?",
        description: "Steht bei der Buchung.",
        placeholder: "Falscher Lohnlauf",
      },
    },
    response: {
      id: "Stapel-ID",
      journalEntryId: "Buchungs-ID",
      reversalJournalEntryId: "ID der Stornobuchung",
    },
    widget: {
      back: "Zurück",
      submitPost: "In die Bücher übernehmen",
      submitReverse: "Eintrag in den Büchern aufheben",
      postedSummary: "{{batchNumber}} · {{status}} · brutto {{gross}}",
      viewList: "Alle Lohnabrechnungen",
      journalHeading: "In den Büchern",
      glNotice:
        "Du kannst den Lohn übernehmen, solange du den Auszahlungsmonat in deinen Büchern noch bearbeiten kannst.",
    },
  },
};
