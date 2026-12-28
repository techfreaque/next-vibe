import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanzen",
    payroll: "lohnbuchhaltung",
    import: "import",
    reconciliation: "abstimmung",
  },
  disclaimer:
    "Lassen Sie Beträge und Konten vor dem Buchen von Ihrer Lohnverrechnung prüfen.",
  enums: {
    batchStatus: {
      DRAFT: "Geht nicht auf",
      RECONCILED: "Bereit zum Buchen",
      POSTED: "Gebucht",
      REVERSED: "Buchung aufgehoben",
    },
    importFormat: {
      CSV_STANDARD: "Datei (CSV)",
      JSON_V1: "Datei (JSON)",
      MANUAL_SUMMARY: "Von Hand eintippen",
    },
    postAction: {
      POST: "Lohn buchen",
      REVERSE: "Buchung aufheben",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Bruttolohnaufwand",
      EMPLOYER_SOCIAL_EXPENSE: "Arbeitgeberanteil Sozialversicherung",
      EMPLOYER_HEALTH_EXPENSE: "Arbeitgeberanteil Krankenversicherung",
      NET_WAGES_PAYABLE: "Verbindlichkeiten Nettolöhne",
      INCOME_TAX_PAYABLE: "Verbindlichkeiten Lohnsteuer",
      SOCIAL_FUND_PAYABLE: "Verbindlichkeiten Sozialversicherung",
      HEALTH_FUND_PAYABLE: "Verbindlichkeiten Krankenversicherung",
      OTHER_DEDUCTIONS_PAYABLE: "Verbindlichkeiten sonstige Abzüge",
    },
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description:
        "Prüfen Sie die Angaben zum Lohnimport und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melden Sie sich an, um Lohnimporte zu verwalten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Sie haben keine Berechtigung für die Lohnimporte dieser Firma.",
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
      description:
        "Der Server ist nicht erreichbar. Bitte versuchen Sie es erneut.",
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
        "Speichern oder verwerfen Sie Ihre Änderungen, bevor Sie die Seite verlassen.",
    },
    invalidDate: "Wählen Sie ein gültiges Datum.",
    invalidReversalDate: "Wählen Sie einen Tag ab dem Auszahlungstag.",
    idempotencyConflict:
      "Dieser Idempotenzschlüssel wurde bereits für einen anderen Lohnstapel verwendet.",
    duplicatePayload:
      "Diese Lohnabrechnung ist schon als {{batchNumber}} vorhanden.",
    mappingAccountInvalid:
      "Jedes Lohnkonto muss ein aktives, bebuchbares Konto dieser Firma sein.",
    mappingAccountTypeMismatch:
      "Konto {{account}} hat die falsche Kontoart für diese Lohnposition (Aufwandskonten für Lohnkosten, Verbindlichkeitskonten für Abführungen).",
    mappingMissing: "Wählen Sie zuerst die Lohnkonten.",
    mappingOtherDeductionsMissing:
      "Der Stapel enthält sonstige Abzüge, daher muss ein Verbindlichkeitskonto für sonstige Abzüge zugeordnet sein.",
    alreadyPosted: "Diese Lohnabrechnung ist schon gebucht.",
    alreadyReversed: "Dieser Lohnstapel ist bereits storniert.",
    notPosted: "Nur gebuchte Lohnstapel können storniert werden.",
    unbalancedBatch:
      "Die Beträge gehen nicht auf: Netto ist Brutto minus Steuer, Versicherung und andere Abzüge.",
    periodClosed: "Der Monat dieses Datums ist in den Büchern geschlossen.",
    exchangeRateMissing:
      "Für den Auszahlungstag gibt es keinen Wechselkurs von {{from}} nach {{to}}.",
    postingFailed:
      "Die ausgeglichene Lohnbuchung konnte nicht erstellt oder gebucht werden.",
    reversalFailed: "Die Lohnbuchung konnte nicht storniert werden.",
    bankMatchedEntry:
      "Die Lohnbuchung ist einer Bankumsatzzeile zugeordnet und kann nicht storniert werden.",
    parse: {
      emptyPayload: "Wählen Sie eine Datei oder fügen Sie den Inhalt ein.",
      invalidHeader:
        "Ordnen Sie jedem Lohnfeld die passende Spalte zu. Die Kostenstelle kann leer bleiben.",
      invalidJson:
        "Die JSON-Daten sind fehlerhaft oder entsprechen nicht dem Lohnformat JSON v1.",
      invalidRowColumnCount:
        "Zeile {{line}} hat eine andere Spaltenanzahl als die Kopfzeile.",
      invalidEmployeeRef:
        "Zeile {{line}}: Geben Sie Name oder Nummer der Person ein.",
      invalidAmount:
        "Zeile {{line}} enthält einen fehlenden, negativen oder ungültigen Betrag (höchstens 2 Nachkommastellen).",
      noLines: "Geben Sie mindestens eine Person ein.",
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
      "Monatliche Lohnabrechnung übernehmen und in einer Buchung verbuchen.",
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
      batchNumber: "Stapelnummer",
      payrollPeriod: "Abrechnungsmonat",
      payDate: "Auszahlungstag",
      sourceFormat: "Quellformat",
      sourceFileName: "Quelldatei",
      sourceSha256: "SHA-256 der Quelle",
      currency: "Währung",
      employeeCount: "Mitarbeiter",
      totalGross: "Brutto",
      totalEmployerSocial: "Arbeitgeberanteil Sozialversicherung",
      totalEmployerHealth: "Arbeitgeberanteil Krankenversicherung",
      totalEmployeeSocial: "Arbeitnehmeranteil Sozialversicherung",
      totalEmployeeHealth: "Arbeitnehmeranteil Krankenversicherung",
      totalIncomeTax: "Einbehaltene Lohnsteuer",
      totalOtherDeductions: "Sonstige Abzüge",
      totalNetPayable: "Netto",
      isBalanced: "Ausgeglichen",
      discrepancy: "Differenz",
      status: "Status",
      notes: "Notizen",
      createdAt: "Importiert am",
      postedAt: "Gebucht am",
      reversedAt: "Storniert am",
      employeeRef: "Mitarbeiterkennung",
      side: "Seite",
      amount: "Betrag",
    },
    widget: {
      configureAccounts: "Lohnkonten",
      importPayroll: "Lohn übernehmen",
      allStatuses: "Alle",
      disclaimerTitle: "Prüfen lassen",
      profileNotConfiguredTitle:
        "Für dieses Land gibt es keine Kontovorschläge",
      profileNotConfiguredMessage:
        "Wählen Sie die Konten selbst. Alles andere funktioniert gleich.",
      profileDraftTitle: "Die Kontovorschläge sind noch nicht geprüft",
      profileDraftMessage:
        "Lassen Sie sie vor dem Buchen von Ihrer Lohnverrechnung bestätigen.",
      mappingHeading: "Lohnkonten",
      mappingSubtitle: "Gelten für jede Lohnbuchung.",
      mappingEmptyTitle: "Wählen Sie einmal die Lohnkonten",
      mappingEmptyMessage:
        "Danach buchen Sie jede Lohnabrechnung mit einem Klick.",
      suggestedLabel: "Vorschlag: {{code}}",
      notMapped: "Nicht gewählt",
      batchesHeading: "Lohnabrechnungen",
      emptyTitle: "Noch keine Lohnabrechnung",
      emptyMessage:
        "Laden Sie die Datei aus der Lohnsoftware hoch oder tippen Sie die Lohnzettel ab.",
      employeesCount: "Mitarbeiter: {{count}}",
      payDateLabel: "Auszahlung am {{date}}",
      balancedYes: "Ausgeglichen",
      balancedNo: "Nicht ausgeglichen",
      details: "Details",
      hideDetails: "Details ausblenden",
      postAction: "Prüfen und buchen",
      reverseAction: "Buchung aufheben",
      discrepancyHeading: "Die Beträge gehen nicht auf",
      discrepancyMessage:
        "{{amount}} Differenz. Korrigieren Sie die Datei und übernehmen Sie sie erneut.",
      previewHeading: "Das wird gebucht",
      sideDebit: "Soll",
      sideCredit: "Haben",
      pageInfo: "Seite {{page}} von {{total}}",
      previous: "Zurück",
      next: "Weiter",
      chooseAccounts: "Konten wählen",
    },
  },
  mapping: {
    title: "Lohnkonten",
    titleShort: "Lohnkonten",
    description:
      "Legen Sie einmal fest, auf welches Konto jeder Teil der Lohnabrechnung kommt.",
    success: {
      title: "Konten gespeichert",
      description: "Die Lohnkonten-Zuordnung wurde gespeichert.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, für die diese Zuordnung gilt.",
      },
      expenseAccount: {
        description: "Aufwandskonto dieser Firma.",
      },
      liabilityAccount: {
        description: "Verbindlichkeitskonto dieser Firma.",
      },
      otherDeductionsAccount: {
        description:
          "Optionales Verbindlichkeitskonto, nur nötig, wenn Stapel sonstige Abzüge enthalten.",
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
        "Ab jetzt wird jede Lohnabrechnung auf diese Konten gebucht.",
      backToList: "Alle Lohnabrechnungen",
      hint: "Arbeitnehmer- und Arbeitgeberanteil der Sozial- und Krankenversicherung kommen auf dasselbe Konto.",
    },
  },
  import: {
    manual: {
      person: "Person (Name oder Nummer)",
      costCentre: "Kostenstelle (optional)",
      gross: "Brutto",
      incomeTax: "Lohnsteuer",
      employeeSocial: "Sozialvers., Mitarbeiter",
      employeeHealth: "Krankenvers., Mitarbeiter",
      otherDeductions: "Andere Abzüge",
      netPayable: "Auszahlung netto",
      employerSocial: "Sozialvers., Firma",
      employerHealth: "Krankenvers., Firma",
      add: "Person hinzufügen",
      remove: "Person {{number}} entfernen",
    },
    title: "Lohnabrechnung übernehmen",
    titleShort: "Lohn übernehmen",
    description:
      "Laden Sie die Datei aus Ihrer Lohnsoftware hoch oder tippen Sie die Beträge von den Lohnzetteln ab. Gebucht wird noch nichts.",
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
        label: "Wie geben Sie es ein?",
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
        description: "An diesem Tag wird der Lohn gebucht.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Währung",
        description: "Nur, wenn es nicht die Firmenwährung ist.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Dateiname",
        description: "Damit Sie die Datei später wiederfinden.",
        placeholder: "lohn-2026-01.csv",
      },
      rawPayload: {
        label: "Oder Inhalt hier einfügen",
        description: "Genau so, wie Ihre Lohnsoftware ihn ausgibt.",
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
      submit: "Prüfen und speichern",
      reconciledTitle: "Gespeichert. Die Beträge gehen auf.",
      draftTitle: "Gespeichert, aber die Beträge gehen nicht auf",
      resultSummary:
        "{{batchNumber}} · {{status}} · Mitarbeiter: {{employees}} · brutto {{gross}} · netto {{net}}",
      reviewAndPost: "Prüfen und buchen",
      backToList: "Alle Lohnabrechnungen",
      insertSample: "Beispiel einsetzen",
      csvHeaderHint:
        "Verwenden Sie die Spaltennamen aus Ihrer Lohnsoftware. Unbekannte Spalten können Sie unten zuordnen.",
      mapColumns: "Spalten der Lohnabrechnung zuordnen",
      noColumn: "Keine Spalte ausgewählt",
      sourceColumn: "Spalte {{index}}: {{header}}",
      useColumns: "Spalten übernehmen",
      downloadSample: "Beispiel-CSV herunterladen",
      liveBalanced: "Die Beträge gehen auf",
      liveUnbalanced: "Die Beträge gehen nicht auf",
      liveSummary:
        "Mitarbeiter: {{employees}} · brutto {{gross}} · netto {{net}} · Differenz {{discrepancy}}",
      liveInvalid: "Noch nicht vollständig oder nicht lesbar",
      liveInvalidMessage: "Prüfen Sie Zeile {{line}}.",
      chooseFile: "Datei wählen",
      otherFile: "Andere Datei wählen",
      dropHint: "CSV- oder JSON-Datei hier ablegen.",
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
        label: "Was möchten Sie tun?",
        description: "Stapel ins Hauptbuch buchen oder stornieren.",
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
      submitPost: "Jetzt buchen",
      submitReverse: "Buchung aufheben",
      postedSummary: "{{batchNumber}} · {{status}} · brutto {{gross}}",
      viewList: "Alle Lohnabrechnungen",
      journalHeading: "In den Büchern",
      glNotice: "Der Monat des Auszahlungstags muss noch offen sein.",
    },
  },
};
