import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanzen",
    payroll: "lohnbuchhaltung",
    import: "import",
    reconciliation: "abstimmung",
  },
  disclaimer:
    "Entwurf zur Prüfung: Lassen Sie Lohnzahlen und Kontenzuordnung vor dem Buchen von Ihrem Lohnbuchhalter prüfen.",
  enums: {
    batchStatus: {
      DRAFT: "Entwurf",
      RECONCILED: "Abgestimmt",
      POSTED: "Gebucht",
      REVERSED: "Storniert",
    },
    importFormat: {
      CSV_STANDARD: "Standard-CSV",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "Manuelle Summenzeilen",
    },
    postAction: {
      POST: "Lohnjournal ins Hauptbuch buchen",
      REVERSE: "Gebuchtes Lohnjournal stornieren",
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
    invalidDate:
      "Das Datum muss ein gültiges Kalenderdatum im Format JJJJ-MM-TT sein.",
    invalidReversalDate:
      "Das Stornodatum muss ein gültiges Datum (JJJJ-MM-TT) am oder nach dem Auszahlungstag sein.",
    idempotencyConflict:
      "Dieser Idempotenzschlüssel wurde bereits für einen anderen Lohnstapel verwendet.",
    duplicatePayload:
      "Genau diese Lohndaten wurden bereits als Stapel {{batchNumber}} importiert.",
    mappingAccountInvalid:
      "Jedes Lohnkonto muss ein aktives, bebuchbares Konto dieser Firma sein.",
    mappingAccountTypeMismatch:
      "Konto {{account}} hat die falsche Kontoart für diese Lohnposition (Aufwandskonten für Lohnkosten, Verbindlichkeitskonten für Abführungen).",
    mappingMissing:
      "Legen Sie vor dem Buchen die Lohnkonten-Zuordnung für diese Firma fest.",
    mappingOtherDeductionsMissing:
      "Der Stapel enthält sonstige Abzüge, daher muss ein Verbindlichkeitskonto für sonstige Abzüge zugeordnet sein.",
    alreadyPosted: "Dieser Lohnstapel ist bereits gebucht.",
    alreadyReversed: "Dieser Lohnstapel ist bereits storniert.",
    notPosted: "Nur gebuchte Lohnstapel können storniert werden.",
    unbalancedBatch:
      "Der Lohnstapel geht nicht auf. Jede Zeile und die Stapelsumme müssen Brutto = Netto + Lohnsteuer + Arbeitnehmeranteile + sonstige Abzüge erfüllen.",
    periodClosed:
      "Für das Buchungs- oder Stornodatum gibt es keine offene Buchungsperiode.",
    exchangeRateMissing:
      "Für den Auszahlungstag gibt es keinen Wechselkurs von {{from}} nach {{to}}.",
    postingFailed:
      "Die ausgeglichene Lohnbuchung konnte nicht erstellt oder gebucht werden.",
    reversalFailed: "Die Lohnbuchung konnte nicht storniert werden.",
    bankMatchedEntry:
      "Die Lohnbuchung ist einer Bankumsatzzeile zugeordnet und kann nicht storniert werden.",
    parse: {
      emptyPayload: "Die Lohndaten sind leer.",
      invalidHeader:
        "Die CSV-Kopfzeile muss lauten: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "Die JSON-Daten sind fehlerhaft oder entsprechen nicht dem Lohnformat JSON v1.",
      invalidRowColumnCount: "Zeile {{line}} hat nicht genau 10 Spalten.",
      invalidEmployeeRef:
        "Zeile {{line}} hat eine leere oder zu lange Mitarbeiterkennung.",
      invalidAmount:
        "Zeile {{line}} enthält einen fehlenden, negativen oder ungültigen Betrag (höchstens 2 Nachkommastellen).",
      noLines: "Die Lohndaten enthalten keine Mitarbeiterzeilen.",
      tooManyLines:
        "Ein Lohnstapel darf höchstens 5000 Mitarbeiterzeilen enthalten.",
      totalTooLarge:
        "Eine Stapelsumme überschreitet den unterstützten Höchstbetrag.",
    },
  },
  list: {
    title: "Lohnimport aus externer Software",
    titleShort: "Lohnimport",
    description:
      "Lohnjournale aus Ihrer Lohnsoftware importieren, centgenau abstimmen und als eine ausgeglichene Buchung ins Hauptbuch übernehmen.",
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
      totalGross: "Bruttolöhne",
      totalEmployerSocial: "Arbeitgeberanteil Sozialversicherung",
      totalEmployerHealth: "Arbeitgeberanteil Krankenversicherung",
      totalEmployeeSocial: "Arbeitnehmeranteil Sozialversicherung",
      totalEmployeeHealth: "Arbeitnehmeranteil Krankenversicherung",
      totalIncomeTax: "Einbehaltene Lohnsteuer",
      totalOtherDeductions: "Sonstige Abzüge",
      totalNetPayable: "Auszuzahlende Nettolöhne",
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
      configureAccounts: "Konten festlegen",
      importPayroll: "Lohn importieren",
      allStatuses: "Alle",
      disclaimerTitle: "Prüfung durch den Lohnbuchhalter nötig",
      profileNotConfiguredTitle: "Für dieses Land nicht eingerichtet",
      profileNotConfiguredMessage:
        "Für das Land dieser Firma gibt es noch kein Lohnprofil. Sie können Löhne mit selbst zugeordneten Konten importieren, abstimmen und buchen. Kontovorschläge erscheinen, sobald das Land eingerichtet ist.",
      profileDraftTitle: "Länderprofil im Entwurf, Prüfung nötig",
      profileDraftMessage:
        "Die vorgeschlagenen Konten für dieses Land sind ein Entwurf. Lassen Sie die Zuordnung der Sozialabgaben vor dem Buchen von Ihrem Lohnbuchhalter bestätigen.",
      mappingHeading: "Lohnkonten-Zuordnung",
      mappingSubtitle: "Sachkonten für jede Zeile der Lohnbuchung.",
      mappingEmptyTitle: "Noch keine Kontenzuordnung",
      mappingEmptyMessage:
        "Ordnen Sie die Lohnpositionen Ihren Sachkonten zu, bevor Sie einen Stapel buchen.",
      suggestedLabel: "Vorschlag: {{code}}",
      notMapped: "Nicht zugeordnet",
      batchesHeading: "Lohnstapel",
      emptyTitle: "Noch keine Lohnstapel",
      emptyMessage:
        "Importieren Sie eine CSV-Datei, JSON oder Summenzeilen aus Ihrer Lohnsoftware.",
      employeesCount: "{{count}} Mitarbeiter",
      payDateLabel: "Auszahlung am {{date}}",
      balancedYes: "Ausgeglichen",
      balancedNo: "Nicht ausgeglichen",
      details: "Details",
      hideDetails: "Details ausblenden",
      postAction: "Prüfen und buchen",
      reverseAction: "Stornieren",
      discrepancyHeading: "Stapel geht nicht auf",
      discrepancyMessage:
        "Differenz von {{amount}}. Korrigieren Sie die Quelldaten und importieren Sie erneut. Nicht ausgeglichene Stapel lassen sich nicht buchen.",
      previewHeading: "Vorschau der Buchung",
      sideDebit: "Soll",
      sideCredit: "Haben",
      pageInfo: "Seite {{page}} von {{total}}",
      previous: "Zurück",
      next: "Weiter",
    },
  },
  mapping: {
    title: "Lohnkonten-Zuordnung",
    titleShort: "Lohnkonten",
    description:
      "Legen Sie fest, auf welche Sachkonten ein Lohnstapel gebucht wird.",
    success: {
      title: "Zuordnung gespeichert",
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
      submit: "Zuordnung speichern",
      savedMessage:
        "Lohnstapel dieser Firma werden mit den gespeicherten Konten gebucht.",
      backToList: "Zurück zu den Lohnstapeln",
      hint: "Arbeitnehmer- und Arbeitgeberanteile laufen über dieselben Verbindlichkeitskonten für Sozial- und Krankenversicherung.",
    },
  },
  import: {
    title: "Lohnjournal importieren",
    titleShort: "Lohn importieren",
    description:
      "Lohnjournal einfügen oder hochladen. Beträge werden centgenau übernommen, jede Zeile und die Stapelsumme werden gegen die Lohnformel geprüft.",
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
        label: "Format",
        description: "Format der Lohndaten.",
      },
      payrollPeriod: {
        label: "Abrechnungsmonat",
        description: "Monat der Lohnabrechnung im Format JJJJ-MM.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Auszahlungstag",
        description: "Buchungsdatum der Lohnbuchung im Format JJJJ-MM-TT.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Währung",
        description:
          "ISO-Währungscode mit 3 Buchstaben. Standard ist die Firmenwährung.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Name der Quelldatei",
        description: "Optionaler Name der exportierten Lohndatei.",
        placeholder: "lohn-2026-01.csv",
      },
      rawPayload: {
        label: "Lohndaten",
        description:
          "CSV- oder JSON-Text genau so, wie ihn die Lohnsoftware exportiert.",
        placeholder: "employeeRef,costCentreCode,gross,...",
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
      submit: "Stapel importieren",
      reconciledTitle: "Stapel abgestimmt",
      draftTitle: "Als Entwurf gespeichert, Differenz gefunden",
      resultSummary:
        "{{batchNumber}} · {{status}} · {{employees}} Mitarbeiter · brutto {{gross}} · netto {{net}}",
      reviewAndPost: "Prüfen und buchen",
      backToList: "Zurück zu den Lohnstapeln",
      insertSample: "Testbeispiel einfügen",
      csvHeaderHint:
        "Kopfzeile: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "Daten gehen auf",
      liveUnbalanced: "Daten gehen nicht auf",
      liveSummary:
        "{{employees}} Mitarbeiter · brutto {{gross}} · netto {{net}} · Differenz {{discrepancy}}",
      liveInvalid: "Daten nicht lesbar",
      liveInvalidMessage: "Prüfen Sie die Daten um Zeile {{line}}.",
    },
  },
  post: {
    title: "Lohnjournal buchen",
    titleShort: "Lohn buchen",
    description:
      "Einen abgestimmten Lohnstapel als eine ausgeglichene Sammelbuchung ins Hauptbuch übernehmen oder einen gebuchten Stapel stornieren.",
    success: {
      title: "Lohnbuchung aktualisiert",
      description: "Die Lohnbuchung wurde gebucht oder storniert.",
    },
    fields: {
      batchId: {
        label: "Lohnstapel",
        description: "Lohnstapel, der gebucht oder storniert wird.",
      },
      action: {
        label: "Aktion",
        description: "Stapel ins Hauptbuch buchen oder stornieren.",
      },
      idempotencyKey: {
        label: "Idempotenzschlüssel",
        description:
          "Ein Aufruf mit demselben Schlüssel liefert das ursprüngliche Ergebnis, ohne doppelt zu buchen.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Stornodatum",
        description:
          "Standard ist der Auszahlungstag. Muss am oder nach diesem Tag und in einer offenen Periode liegen.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Stornogrund",
        description: "Optionale Notiz an der Stornobuchung.",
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
      submitPost: "Ins Hauptbuch buchen",
      submitReverse: "Buchung stornieren",
      postedSummary: "{{batchNumber}} · {{status}} · brutto {{gross}}",
      viewList: "Zurück zu den Lohnstapeln",
      journalHeading: "Buchungszeilen",
      glNotice:
        "Zum Buchen brauchen Sie eine offene Periode für den Auszahlungstag, eine gespeicherte Kontenzuordnung und einen centgenau ausgeglichenen Stapel.",
    },
  },
};
