import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    offsetting: "verrechnung",
    ar: "forderungen",
    ap: "verbindlichkeiten",
    netting: "saldierung",
  },
  disclaimer:
    "Entwurf einer bilateralen Aufrechnungserklärung — prüfen Sie gesetzliche Voraussetzungen und Unterschriften mit Rechts- oder Steuerberatung.",
  enums: {
    offsetStatus: {
      DRAFT: "Entwurf",
      POSTED: "Gebucht",
      REVERSED: "Storniert",
    },
    offsetSide: {
      RECEIVABLE: "Forderung (AR)",
      PAYABLE: "Verbindlichkeit (AP)",
    },
    postAction: {
      POST: "Aufrechnung im Hauptbuch buchen",
      REVERSE: "Gebuchte Aufrechnung stornieren",
    },
  },
  errors: {
    validation: {
      title: "Validierungsfehler",
      description: "Prüfen Sie die Angaben zur gegenseitigen Aufrechnung.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description:
        "Melden Sie sich an, um gegenseitige Aufrechnungen zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung für die Aufrechnungen dieses Unternehmens.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Die angeforderte Aufrechnung oder der Beleg wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Aufrechnung kann im aktuellen Status nicht verarbeitet werden.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar. Bitte versuchen Sie es erneut.",
    },
    server: {
      title: "Serverfehler",
      description: "Unerwarteter Fehler bei der Verarbeitung der Aufrechnung.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description:
        "Speichern oder verwerfen Sie Ihre Änderungen vor dem Verlassen.",
    },
    unbalancedAllocations:
      "Die Summe der Forderungszuordnungen muss der Summe der Verbindlichkeitszuordnungen entsprechen und größer als null sein.",
    emptyAllocations:
      "Wählen Sie mindestens eine offene Ausgangsrechnung und eine offene Eingangsrechnung.",
    duplicateDocument:
      "Jede Rechnung darf pro Aufrechnung nur einmal enthalten sein.",
    invalidAllocationAmount:
      "Jeder Zuordnungsbetrag muss eine positive ganze Cent-Zahl sein.",
    mixedCurrency:
      "Alle zugeordneten Belege müssen dieselbe Währung wie die Aufrechnung haben.",
    overAllocation:
      "Der zugeordnete Betrag übersteigt den aktuellen offenen Saldo von {{documentNumber}}.",
    invalidCurrency:
      "Die Währung muss ein dreistelliger ISO-Großbuchstabencode sein.",
    invalidDate:
      "Das Aufrechnungsdatum muss ein gültiges Datum im Format JJJJ-MM-TT sein.",
    invalidReversalDate:
      "Das Stornodatum muss ein gültiges Datum am oder nach dem Aufrechnungsdatum sein.",
    documentUnavailable:
      "Mindestens ein ausgewählter Beleg ist nicht mehr für die Aufrechnung offen.",
    controlAccountMissing:
      "Aktive bebuchbare Debitoren- und Kreditoren-Sammelkonten sind erforderlich.",
    controlAccountInvalid:
      "Das ausgewählte Debitoren- oder Kreditorenkonto ist für dieses Unternehmen ungültig.",
    periodClosed:
      "Für das angegebene Buchungs- oder Stornodatum ist keine offene Buchungsperiode vorhanden.",
    idempotencyConflict:
      "Dieser Idempotenzschlüssel wurde bereits für eine andere Aufrechnung verwendet.",
    alreadyPosted: "Diese Aufrechnung wurde bereits gebucht.",
    alreadyReversed: "Diese Aufrechnung wurde bereits storniert.",
    notPosted: "Nur gebuchte Aufrechnungen können storniert werden.",
    settlementPostingFailed:
      "Ausgeglichene Aufrechnungsbuchungen konnten nicht gebucht werden.",
    settlementReversalFailed:
      "Eine oder mehrere Aufrechnungsbuchungen konnten nicht storniert werden.",
    bankMatchedSettlement:
      "Eine Ausgleichsbuchung ist mit einer Bankauszugszeile verknüpft und kann nicht storniert werden.",
  },
  list: {
    title: "Gegenseitige AR/AP-Aufrechnung",
    titleShort: "AR/AP-Aufrechnung",
    description:
      "Offene bilaterale Salden prüfen, ausgeglichene Aufrechnungsentwürfe erstellen, ins Hauptbuch buchen und Entwürfe von Aufrechnungserklärungen einsehen.",
    success: {
      title: "Aufrechnungen geladen",
      description:
        "Geeignete Geschäftspartner und Aufrechnungen wurden geladen.",
    },
    fields: {
      companyId: {
        label: "Unternehmen",
        description:
          "Unternehmen für die Anzeige geeigneter Geschäftspartner und Aufrechnungen.",
      },
      status: {
        label: "Status",
        description: "Aufrechnungen nach Status filtern.",
        placeholder: "Alle Status",
      },
      currency: {
        label: "Währung",
        description: "Optionaler dreistelliger ISO-Währungsfilter.",
        placeholder: "EUR",
      },
      page: {
        label: "Seite",
        description: "Seitennummer der Aufrechnungsliste.",
      },
      pageSize: {
        label: "Seitengröße",
        description: "Anzahl der Aufrechnungen pro Seite.",
      },
    },
    response: {
      totalCount: "Gesamtanzahl",
      selectedCompanyId: "Ausgewählte Unternehmens-ID",
      selectedCompanyName: "Unternehmen",
      eligibleCounterparties: "Geeignete bilaterale Geschäftspartner",
      offsets: "Gegenseitige Aufrechnungen",
      offsetNumber: "Aufrechnungsnummer",
      counterpartyName: "Geschäftspartner",
      counterpartyTaxId: "USt-IdNr. / Steuernummer",
      currency: "Währung",
      offsetDate: "Aufrechnungsdatum",
      totalOffsetCents: "Gesamtaufrechnung (Cent)",
      totalOffsetFormatted: "Gesamtaufrechnung",
      status: "Status",
      writtenNoticeReference: "Erklärungsreferenz",
      notes: "Notizen",
      journalEntryId: "Primäre Hauptbuchbuchung",
      reversalJournalEntryId: "Stornobuchung",
      postedAt: "Gebucht am",
      reversedAt: "Storniert am",
      createdAt: "Erstellt am",
      documentNumber: "Beleg",
      side: "Seite",
      allocatedCents: "Zugeordnet (Cent)",
      allocatedFormatted: "Zugeordnet",
      openBeforeCents: "Offen vorher (Cent)",
      openBeforeFormatted: "Offen vorher",
      receivableOpenCents: "Offene Forderungen (Cent)",
      payableOpenCents: "Offene Verbindlichkeiten (Cent)",
      maxOffsettableCents: "Maximal aufrechenbar (Cent)",
    },
    widget: {
      createOffset: "Aufrechnung erstellen",
      allStatuses: "Alle Status",
      eligibleHeading: "Geeignete bilaterale Geschäftspartner",
      eligibleSubtitle:
        "Geschäftspartner mit offenen Ausgangsrechnungen (AR) und freigegebenen Eingangsrechnungen (AP) in derselben Währung.",
      noEligibleTitle: "Keine aufrechenbaren bilateralen Salden",
      noEligibleMessage:
        "Geschäftspartner erscheinen hier, sobald offene Forderungen und offene Verbindlichkeiten in derselben Währung bestehen.",
      openReceivables: "Offene AR",
      openPayables: "Offene AP",
      maxOffsettable: "Max. aufrechenbar",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "Aufrechnung anlegen",
      offsetsHeading: "Gegenseitige Aufrechnungen",
      emptyTitle: "Noch keine Aufrechnungen",
      emptyMessage:
        "Erstellen Sie eine ausgeglichene Aufrechnung aus einem geeigneten Geschäftspartner oder geben Sie Zuordnungen manuell ein.",
      postAction: "Im Hauptbuch buchen",
      reverseAction: "Stornieren",
      viewNotice: "Erklärung",
      hideNotice: "Erklärung ausblenden",
      downloadNotice: "Erklärung herunterladen (.md)",
      allocationsCount: "{{count}} Zuordnungen",
      offsetDateLabel: "Datum: {{date}}",
      noticeTitle: "Entwurf der bilateralen Aufrechnungserklärung",
      pageInfo: "Seite {{page}} von {{total}}",
      previous: "Zurück",
      next: "Weiter",
    },
  },
  create: {
    title: "Gegenseitige AR/AP-Aufrechnung erstellen",
    titleShort: "Aufrechnung erstellen",
    description:
      "Erstellt einen ausgeglichenen Aufrechnungsentwurf zwischen offenen Ausgangsrechnungen und Eingangsrechnungen desselben Geschäftspartners.",
    success: {
      title: "Aufrechnungsentwurf erstellt",
      description:
        "Ausgeglichener Entwurf wurde gespeichert und ist buchungsbereit.",
    },
    fields: {
      companyId: {
        label: "Unternehmen",
        description: "Unternehmen, das die Aufrechnung erstellt.",
      },
      counterpartyName: {
        label: "Geschäftspartner",
        description: "Rechtlicher oder Anzeigename des Geschäftspartners.",
        placeholder: "Danube Partner GmbH",
      },
      counterpartyTaxId: {
        label: "USt-IdNr. / Steuernummer",
        description: "Optionale Umsatzsteuer- oder Steuernummer.",
        placeholder: "DE123456789",
      },
      currency: {
        label: "Währung",
        description:
          "Dreistelliger ISO-Währungscode aller ausgewählten Belege.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Aufrechnungsdatum",
        description: "Wirksames Buchungsdatum der Aufrechnung (JJJJ-MM-TT).",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "Debitoren-Sammelkonto",
        description: "Optionale ID des aktiven Forderungskontos.",
      },
      apAccountId: {
        label: "Kreditoren-Sammelkonto",
        description: "Optionale ID des aktiven Verbindlichkeitskontos.",
      },
      writtenNoticeReference: {
        label: "Referenz der Aufrechnungserklärung",
        description:
          "Optionale Vertrags-, Vereinbarungs- oder Erklärungsreferenz.",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "Notizen",
        description: "Optionale interne Buchungsnotiz.",
        placeholder: "Bilaterale Aufrechnung gemäß Vereinbarung",
      },
      idempotencyKey: {
        label: "Idempotenzschlüssel",
        description:
          "Optionaler eindeutiger Schlüssel zur Vermeidung von Duplikaten.",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "Forderungszuordnungen (AR)",
        description:
          "Offene Ausgangsrechnungen und Aufrechnungsbeträge in Cent.",
      },
      payableAllocations: {
        label: "Verbindlichkeitszuordnungen (AP)",
        description:
          "Offene freigegebene Eingangsrechnungen und Beträge in Cent.",
      },
    },
    response: {
      id: "Aufrechnungs-ID",
      offsetNumber: "Aufrechnungsnummer",
      status: "Status",
      totalOffsetCents: "Gesamtaufrechnung (Cent)",
      totalOffsetFormatted: "Gesamtaufrechnung",
      idempotentReplay: "Idempotente Wiederholung",
    },
    widget: {
      back: "Zurück",
      selectCandidate: "Geeigneten Geschäftspartner wählen",
      selectCandidateHint:
        "Wählen Sie einen Geschäftspartner, um offene Forderungen und Verbindlichkeiten zu laden.",
      receivablesSection: "Ausgangsrechnungen (AR)",
      payablesSection: "Eingangsrechnungen (AP)",
      openLabel: "Offen: {{amount}}",
      allocateLabel: "Aufrechnungsbetrag",
      arTotalLabel: "Summe AR zugeordnet",
      apTotalLabel: "Summe AP zugeordnet",
      differenceLabel: "Differenz",
      balancedBadge: "Ausgeglichen",
      unbalancedBadge: "Unausgeglichen",
      autoBalance: "Automatisch ausgleichen",
      submitDraft: "Aufrechnungsentwurf speichern",
      postNow: "Jetzt im Hauptbuch buchen",
      backToList: "Alle Aufrechnungen anzeigen",
      noOpenDocs:
        "Wählen Sie ein Unternehmen mit offenen Ausgangs- und Eingangsrechnungen.",
    },
  },
  post: {
    title: "Aufrechnung buchen oder stornieren",
    titleShort: "Buchen / Stornieren",
    description:
      "Bucht einen Aufrechnungsentwurf atomar im Hauptbuch oder storniert eine gebuchte Aufrechnung.",
    success: {
      title: "Aufrechnung aktualisiert",
      description:
        "Hauptbuchbuchungen und offene AR/AP-Salden wurden atomar aktualisiert.",
    },
    fields: {
      offsetId: {
        label: "Gegenseitige Aufrechnung",
        description: "ID der zu buchenden oder zu stornierenden Aufrechnung.",
      },
      action: {
        label: "Aktion",
        description:
          "POST zum Buchen eines Entwurfs oder REVERSE zum Stornieren.",
      },
      idempotencyKey: {
        label: "Idempotenzschlüssel",
        description:
          "Optionaler eindeutiger Schlüssel für sichere Wiederholung.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Stornodatum",
        description:
          "Optionales Datum im Format JJJJ-MM-TT für Stornobuchungen.",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "Stornogrund",
        description: "Optionale Begründung für die Stornobuchung.",
        placeholder: "Geschäftspartner hat Zuordnung beanstandet",
      },
    },
    response: {
      id: "Aufrechnungs-ID",
      offsetNumber: "Aufrechnungsnummer",
      status: "Status",
      totalOffsetCents: "Gesamtaufrechnung (Cent)",
      totalOffsetFormatted: "Gesamtaufrechnung",
      journalEntryId: "Primäre Hauptbuchbuchung",
      reversalJournalEntryId: "Stornobuchung",
      settlementJournalEntryIds: "Ausgleichsbuchungen",
      reversalJournalEntryIds: "Stornobuchungen",
      idempotentReplay: "Idempotente Wiederholung",
    },
    widget: {
      back: "Zurück",
      submitPost: "Aufrechnung im Hauptbuch buchen",
      submitReverse: "Aufrechnung stornieren",
      glNotice:
        "Die Buchung erstellt ausgeglichene Ausgleichsbuchungen mit identischer Reduktion von Forderungen und Verbindlichkeiten ohne Verrechnungssaldo.",
      viewList: "Zurück zu den Aufrechnungen",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
