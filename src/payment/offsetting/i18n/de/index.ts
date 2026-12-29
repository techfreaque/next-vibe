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
    "Das ist ein Entwurf. Lass Voraussetzungen und Unterschriften von deiner Rechts- oder Steuerberatung prüfen, bevor du ihn verschickst.",
  letter: {
    invoicesFrom: "Rechnungen von {{name}}",
    between: "Zwischen",
  },
  enums: {
    offsetStatus: {
      DRAFT: "Entwurf",
      POSTED: "Gebucht",
      REVERSED: "Rückgängig gemacht",
    },
    offsetSide: {
      RECEIVABLE: "Forderung (AR)",
      PAYABLE: "Verbindlichkeit (AP)",
    },
    postAction: {
      POST: "Buchen",
      REVERSE: "Rückgängig machen",
    },
  },
  errors: {
    validation: {
      title: "Validierungsfehler",
      description:
        "Prüfe die Angaben zur Aufrechnung und versuch es noch einmal.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um Aufrechnungen zu sehen.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du hast keinen Zugriff auf die Aufrechnungen dieses Unternehmens.",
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
      description: "Der Server ist nicht erreichbar. Versuch es noch einmal.",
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
      description: "Speichere oder verwirf deine Änderungen, bevor du gehst.",
    },
    unbalancedAllocations:
      "Beide Seiten müssen gleich hoch und größer als null sein. Ändere die Beträge oder lass sie dir vorschlagen.",
    emptyAllocations:
      "Trag auf jeder Seite bei mindestens einer Rechnung einen Betrag ein.",
    duplicateDocument:
      "Jede Rechnung darf pro Aufrechnung nur einmal enthalten sein.",
    invalidAllocationAmount:
      "Jeder Zuordnungsbetrag muss eine positive ganze Cent-Zahl sein.",
    mixedCurrency:
      "Alle zugeordneten Belege müssen dieselbe Währung wie die Aufrechnung haben.",
    overAllocation:
      "Der Betrag ist höher als der offene Rest von {{documentNumber}}.",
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
    title: "Rechnungen gegeneinander aufrechnen",
    titleShort: "Aufrechnung",
    description:
      "Ist ein Kunde auch dein Lieferant, rechnest du beide Seiten gegeneinander auf und zahlst nur den Rest.",
    success: {
      title: "Aufrechnungen geladen",
      description:
        "Geeignete Geschäftspartner und Aufrechnungen wurden geladen.",
    },
    fields: {
      search: {
        label: "Suche",
        description: "Nummer der Aufrechnung, Firma oder USt-IdNr.",
        placeholder: "Nummer, Firma oder USt-IdNr.",
      },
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
        placeholder: "Alle Währungen",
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
      selectedCompanyName: "Unternehmen",
      offsetNumber: "Nummer",
      counterpartyName: "Geschäftspartner",
      counterpartyTaxId: "USt-IdNr. / Steuernummer",
      currency: "Währung",
      offsetDate: "Datum",
      totalOffsetFormatted: "Betrag",
      status: "Status",
      notes: "Notizen",
      postedAt: "Gebucht am",
      reversedAt: "Rückgängig gemacht am",
      createdAt: "Erstellt am",
      documentNumber: "Beleg",
      side: "Gehört zu",
      allocatedFormatted: "Aufgerechnet",
      openBeforeCents: "Offen vorher (Cent)",
      openBeforeFormatted: "Vorher offen",
      receivableOpenCents: "Offene Forderungen (Cent)",
      payableOpenCents: "Offene Verbindlichkeiten (Cent)",
      maxOffsettableCents: "Maximal aufrechenbar (Cent)",
    },
    widget: {
      createOffset: "Neue Aufrechnung",
      eligibleHeading: "Beide schulden sich etwas",
      eligibleSubtitle:
        "Offene Rechnungen von dir und offene Rechnungen an dich, in derselben Währung.",
      noEligibleTitle: "Nichts aufzurechnen",
      noEligibleMessage:
        "Eine Firma erscheint hier, sobald sie dir eine Rechnung schuldet und du ihr auch eine, in derselben Währung.",
      openReceivables: "Schuldet dir",
      openPayables: "Du schuldest",
      createFromCounterparty: "Aufrechnen",
      emptyTitle: "Noch keine Aufrechnungen",
      emptyMessage:
        "Schuldet ihr euch gegenseitig etwas, rechnest du hier beides gegeneinander auf.",
      postAction: "Buchen",
      reverseAction: "Rückgängig machen",
      downloadNotice: "Schreiben herunterladen",
      noticeTitle: "Entwurf des Schreibens an die andere Firma",
    },
  },
  record: {
    title: "Aufrechnung",
    description:
      "Welche Rechnungen sie ausgleicht, und das Schreiben an die andere Firma.",
    loaded: "Aufrechnung geladen",
    documents: "Rechnungen",
    copyLetter: "Schreiben kopieren",
    letterCopied: "Schreiben kopiert",
    copyFailed: "Kopieren hat nicht geklappt",
  },
  create: {
    title: "Neue Aufrechnung",
    titleShort: "Neue Aufrechnung",
    description:
      "Wähle, welche Rechnungen sich gegenseitig ausgleichen. Gebucht wird erst, wenn du den Entwurf bestätigst.",
    success: {
      title: "Entwurf gespeichert",
      description: "Prüfe den Entwurf und buche ihn, wenn alles stimmt.",
    },
    fields: {
      companyId: {
        label: "Unternehmen",
        description: "Unternehmen, das die Aufrechnung erstellt.",
      },
      counterpartyName: {
        label: "Name im Schreiben",
        description: "Rechtlicher oder Anzeigename des Geschäftspartners.",
        placeholder: "Danube Partner GmbH",
      },
      counterpartyTaxId: {
        label: "Deren USt-IdNr.",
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
        label: "Datum",
        description: "An diesem Tag wird die Aufrechnung gebucht.",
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
        label: "Nummer der Vereinbarung oder des Schreibens",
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
      selectCandidate: "Mit wem rechnest du auf?",
      selectCandidateHint:
        "Wähle einen Geschäftspartner, dann erscheinen die offenen Rechnungen beider Seiten.",
      receivablesSection: "Schuldet dir",
      payablesSection: "Du schuldest",
      openLabel: "Offen: {{amount}}",
      allocateLabel: "Aufrechnungsbetrag",
      arTotalLabel: "Aus deinen Rechnungen",
      apTotalLabel: "Aus deren Rechnungen",
      differenceLabel: "Differenz",
      balancedBadge: "Beide Seiten gleich",
      unbalancedBadge: "Beide Seiten müssen gleich sein",
      autoBalance: "Beträge vorschlagen",
      submitDraft: "Entwurf speichern",
      postNow: "Jetzt buchen",
      backToList: "Alle Aufrechnungen anzeigen",
      noOpenDocs:
        "Wähle ein Unternehmen mit offenen Ausgangs- und Eingangsrechnungen.",
      more: "Schreiben und Notizen",
    },
  },
  post: {
    title: "Aufrechnung buchen oder rückgängig machen",
    titleShort: "Buchen oder rückgängig",
    description:
      "Beim Buchen gelten die gewählten Beträge auf beiden Seiten als bezahlt. Rückgängig machen öffnet sie wieder.",
    success: {
      title: "Erledigt",
      description:
        "Die Buchung steht, und die offenen Beträge der Rechnungen stimmen wieder.",
    },
    fields: {
      offsetId: {
        label: "Aufrechnung",
        description: "ID der zu buchenden oder zu stornierenden Aufrechnung.",
      },
      action: {
        label: "Was möchtest du tun?",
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
        label: "Rückgängig zum",
        description: "Leer: der Tag der Aufrechnung.",
        placeholder: "Tag der Aufrechnung",
      },
      reversalReason: {
        label: "Grund",
        description: "Optionale Begründung für die Stornobuchung.",
        placeholder: "z. B. falsche Rechnung gewählt",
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
      submitPost: "Aufrechnung buchen",
      submitReverse: "Aufrechnung rückgängig machen",
      glNotice:
        "Die Buchung erstellt ausgeglichene Ausgleichsbuchungen mit identischer Reduktion von Forderungen und Verbindlichkeiten ohne Verrechnungssaldo.",
      viewList: "Alle Aufrechnungen",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
