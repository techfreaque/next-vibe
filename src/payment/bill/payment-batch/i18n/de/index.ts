import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    bill: "rechnung",
    ap: "kreditorenbuchhaltung",
    paymentBatch: "zahlungsstapel",
    sepa: "sepa",
  },
  disclaimer:
    "Zahlungsdatei zum manuellen Hochladen bei Ihrer Bank erstellt. Prüfen Sie IBANs und Beträge in Ihrem Bankportal, bevor Sie die Ausführung freigeben.",
  enums: {
    batchStatus: {
      DRAFT: "Entwurf",
      PENDING_APPROVAL: "Wartet auf Freigabe",
      APPROVED: "Freigegeben",
      EXPORTED: "Exportiert",
      CANCELLED: "Storniert",
    },
    approvalAction: {
      approve: "Stapel freigeben",
      reject: "Stapel ablehnen",
      cancel: "Stapel stornieren",
    },
    exportFormat: {
      sepa_pain001: "SEPA pain.001.001.03 XML",
      csv: "CSV-Zahlungsübersicht",
      json: "JSON-Zahlungsübersicht",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "Für die Rechnung {{billNumber}} hat sich die Bankverbindung geändert. Prüfe die Lieferanten-IBAN in den Prüfungen vor der Freigabe.",
    validation: {
      title: "Validierungsfehler",
      description:
        "Prüfen Sie die Angaben zum Zahlungsstapel und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melden Sie sich an, um Zahlungsstapel zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung für diese Aktion am Zahlungsstapel.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Zahlungsstapel oder Rechnung wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description: "Der Status des Zahlungsstapels verhindert diese Aktion.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Der Zahlungsstapel konnte nicht verarbeitet werden. Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben ungespeicherte Änderungen.",
    },
    emptyItems:
      "Wählen Sie mindestens eine freigegebene Rechnung für den Zahlungsstapel aus.",
    duplicateBillInRequest:
      "Rechnung {{billId}} ist in diesem Stapel mehrfach aufgeführt.",
    billNotFound:
      "Rechnung {{billId}} wurde in diesem Unternehmen nicht gefunden.",
    billNotApproved:
      "Rechnung {{billNumber}} hat den Status {{status}} und muss vor der Aufnahme in einen Zahlungsstapel freigegeben sein.",
    mixedCurrencies:
      "Alle Rechnungen in einem Zahlungsstapel müssen dieselbe Währung haben (gefunden: {{first}} und {{other}}).",
    billZeroOpenAmount:
      "Rechnung {{billNumber}} hat keinen offenen Restbetrag mehr.",
    amountExceedsOpen:
      "Der angeforderte Betrag {{requested}} für Rechnung {{billNumber}} übersteigt den offenen Betrag von {{open}}.",
    billInActiveBatch:
      "Rechnung {{billNumber}} ist bereits im aktiven Zahlungsstapel {{batchNumber}} enthalten.",
    missingDebtorIban:
      "Geben Sie eine Auftraggeber-IBAN an oder hinterlegen Sie zunächst die Bankdaten des Unternehmens.",
    invalidDebtorIban:
      "Auftraggeber-IBAN {{iban}} ist ungültig (ISO 13616 Mod-97-Prüfung fehlgeschlagen).",
    invalidDebtorBic: "Auftraggeber-BIC {{bic}} ist ungültig.",
    missingCreditorIban:
      "Geben Sie eine Empfänger-IBAN für Rechnung {{billNumber}} an.",
    invalidCreditorIban:
      "Empfänger-IBAN {{iban}} für Rechnung {{billNumber}} ist ungültig (ISO 13616 Mod-97-Prüfung fehlgeschlagen).",
    invalidCreditorBic:
      "Empfänger-BIC {{bic}} für Rechnung {{billNumber}} ist ungültig.",
    selfApprovalForbidden:
      "Vier-Augen-Verstoß: Der Ersteller dieses Stapels darf ihn nicht selbst freigeben oder ablehnen. Ein anderer Unternehmens-Admin muss prüfen.",
    staleRevision:
      "Dieser Zahlungsstapel wurde durch eine andere Anfrage geändert (erwartete Revision {{expected}}, aktuelle Revision {{current}}). Bitte neu laden.",
    invalidStatusTransition:
      "Aktion {{action}} ist im Stapelstatus {{status}} nicht zulässig.",
    billChangedSincePrep:
      "Rechnung {{billNumber}} ist nicht mehr zahlbar (Status {{status}}, offener Betrag {{open}}, Stapelbetrag {{amount}}).",
    exportRequiresApproved:
      "Der Zahlungsstapel muss vor dem Export freigegeben sein (aktueller Status: {{status}}).",
    sepaRequiresEur:
      "SEPA pain.001.001.03 erfordert die Währung EUR (Stapelwährung ist {{currency}}). Verwenden Sie stattdessen den CSV- oder JSON-Export.",
    invalidExecutionDate:
      "Geben Sie ein gültiges Ausführungsdatum ein (JJJJ-MM-TT).",
  },
  list: {
    title: "Zahlungsstapel",
    titleShort: "Zahlungsstapel",
    description:
      "Lieferanten-Sammelzahlungen vor dem Bank-Upload vorbereiten, im Vier-Augen-Prinzip freigeben und exportieren.",
    success: {
      title: "Zahlungsstapel geladen",
      description: "Zahlungsstapel erfolgreich abgerufen.",
    },
    fields: {
      companyId: {
        label: "Unternehmen",
        description: "Zahlungsstapel nach Unternehmen filtern",
      },
      status: {
        label: "Status",
        description: "Zahlungsstapel nach Freigabestatus filtern",
        placeholder: "Alle Status",
      },
      currency: {
        label: "Währung",
        description: "Nach 3-stelligem ISO-Währungscode filtern",
        placeholder: "EUR",
      },
      page: {
        label: "Seite",
        description: "Seitennummer",
      },
      pageSize: {
        label: "Seitengröße",
        description: "Anzahl der Stapel pro Seite",
      },
    },
    response: {
      totalCount: "Gesamtanzahl Stapel",
      batches: "Zahlungsstapel",
      batchNumber: "Stapelnummer",
      status: "Status",
      currency: "Währung",
      controlSum: "Kontrollsumme",
      itemCount: "Positionen",
      requestedExecutionDate: "Ausführungsdatum",
      debtorIban: "Auftraggeber-IBAN",
      revision: "Revision",
      createdAt: "Erstellt",
    },
    widget: {
      allStatuses: "Alle",
      prepareBatch: "Zahlungsstapel vorbereiten",
      emptyTitle: "Noch keine Zahlungsstapel",
      emptyMessage:
        "Bereiten Sie einen Zahlungsstapel aus freigegebenen Lieferantenrechnungen vor, um ihn im Vier-Augen-Prinzip freizugeben und eine Bankdatei zu exportieren.",
      itemsCount: "{{count}} Rechnungen",
      executionDate: "Ausführung {{date}}",
      pageInfo: "Seite {{page}} von {{total}}",
      previous: "Zurück",
      next: "Weiter",
      allCompanies: "Alle Unternehmen",
    },
  },
  create: {
    title: "Zahlungsstapel vorbereiten",
    titleShort: "Stapel vorbereiten",
    description:
      "Freigegebene Lieferantenrechnungen einer Währung zu einem Zahlungsstapel für das Vier-Augen-Prinzip bündeln.",
    success: {
      title: "Zahlungsstapel vorbereitet",
      description:
        "Stapel zur Prüfung bereitgestellt. Offene Posten und Hauptbuch bleiben unverändert.",
    },
    fields: {
      companyId: {
        label: "Unternehmen",
        description:
          "Unternehmen, das die ausgewählten Lieferantenrechnungen bezahlt",
      },
      requestedExecutionDate: {
        label: "Gewünschtes Ausführungsdatum",
        description: "Ziel-Ausführungsdatum der Bank (JJJJ-MM-TT)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Auftraggebername",
        description: "Kontoinhaber (Standard: Bankprofil des Unternehmens)",
        placeholder: "Muster GmbH",
      },
      debtorIban: {
        label: "Auftraggeber-IBAN",
        description: "Zahlendes Bankkonto (Mod-97-geprüft)",
        placeholder: "DE89370400440532013000",
      },
      debtorBic: {
        label: "Auftraggeber-BIC",
        description: "Optionaler SWIFT/BIC-Code der zahlenden Bank",
        placeholder: "COBADEFFXXX",
      },
      billIds: {
        label: "Freigegebene Rechnungs-IDs",
        description:
          "Optionale Liste freigegebener Rechnungs-IDs mit gespeicherten Bankdaten",
      },
      items: {
        label: "Zahlungsanweisungen",
        description:
          "Freigegebene Lieferantenrechnungen mit Empfänger-IBAN, optionaler BIC, Betrag und Verwendungszweck",
      },
      idempotencyKey: {
        label: "Idempotenzschlüssel",
        description:
          "Optionaler eindeutiger Schlüssel für sichere Wiederholungen",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "Als Entwurf speichern",
        description:
          "Im Status ENTWURF speichern statt zur Freigabe vorzulegen",
      },
      dryRun: {
        label: "Testlauf-Vorschau",
        description: "Alle Rechnungen und IBANs ohne Speicherung prüfen",
      },
    },
    response: {
      id: "Stapel-ID",
      batchNumber: "Stapelnummer",
      status: "Status",
      currency: "Währung",
      itemCount: "Positionen",
      controlSum: "Kontrollsumme",
      revision: "Revision",
      dryRun: "Testlauf",
      idempotentReplay: "Bestehender Stapel zurückgegeben",
    },
    widget: {
      back: "Zurück",
      debtorSection: "Auftraggeberkonto & Termin",
      billsSection: "Freigegebene Lieferantenrechnungen auswählen",
      selectCompanyFirst:
        "Wählen Sie zuerst ein Unternehmen aus, um freigegebene Rechnungen zu laden.",
      noApprovedBills:
        "Keine freigegebenen Lieferantenrechnungen für dieses Unternehmen gefunden.",
      selectBill: "Aufnehmen",
      creditorIban: "Empfänger-IBAN",
      creditorBic: "Empfänger-BIC (optional)",
      remittanceInfo: "Verwendungszweck",
      amount: "Zahlbetrag",
      summaryTitle: "Stapelübersicht",
      selectedCount: "Ausgewählte Rechnungen",
      controlSum: "Kontrollsumme",
      currencyLabel: "Stapelwährung",
      submitButton: "Stapel zur Freigabe vorbereiten",
      dryRunTitle: "Testlauf-Prüfung bestanden",
      dryRunMessage:
        "{{count}} Rechnungen über insgesamt {{total}} validiert. Es wurde kein Stapel gespeichert.",
      idempotentReplay:
        "Bestehender Stapel für diesen Idempotenzschlüssel zurückgegeben.",
      viewBatch: "Zahlungsstapel öffnen",
      prepareAnother: "Weiteren Stapel vorbereiten",
      billTotalLabel: "Rechnungssumme: {{amount}}",
      noGlMutationNotice:
        "Die Vorbereitung eines Zahlungsstapels verändert weder Kreditorensalden noch Hauptbuchbuchungen.",
    },
  },
  get: {
    title: "Zahlungsstapel-Details",
    titleShort: "Stapeldetails",
    description:
      "Zahlungsanweisungen, Vier-Augen-Freigabestatus und Exporthistorie einsehen.",
    success: {
      title: "Zahlungsstapel geladen",
      description: "Details zum Zahlungsstapel abgerufen.",
    },
    fields: {
      batchId: {
        label: "Zahlungsstapel",
        description: "Kennung des Zahlungsstapels",
      },
    },
    response: {
      id: "Stapel-ID",
      batchNumber: "Stapelnummer",
      status: "Status",
      currency: "Währung",
      debtorName: "Auftraggebername",
      debtorIban: "Auftraggeber-IBAN",
      debtorBic: "Auftraggeber-BIC",
      requestedExecutionDate: "Ausführungsdatum",
      itemCount: "Positionen",
      controlSum: "Kontrollsumme",
      revision: "Revision",
      exportSha256: "Export-SHA-256",
    },
    widget: {
      back: "Zurück",
      submit: "Stapel laden",
      reviewAndApprove: "Prüfen & freigeben",
      exportFile: "Zahlungsdatei exportieren",
      selfApprovalNoticeTitle: "Vier-Augen-Prinzip aktiv",
      selfApprovalNoticeBody:
        "Sie haben diesen Stapel vorbereitet. Ein anderer Unternehmens-Admin oder Eigentümer muss ihn vor dem Export prüfen und freigeben.",
      metricTotal: "Kontrollsumme",
      metricItems: "Anweisungen",
      metricExecutionDate: "Ausführungsdatum",
      metricRevision: "Revision",
      detailsSection: "Stapeldetails & Prüfprotokoll",
      company: "Unternehmen",
      debtorName: "Auftraggebername",
      debtorIban: "Auftraggeber-IBAN",
      debtorBic: "Auftraggeber-BIC",
      preparedBy: "Vorbereitet von (Ersteller)",
      approvedBy: "Geprüft von (Freigeber)",
      approvedAt: "Geprüft am",
      approvalNote: "Prüfnotiz",
      exportedBy: "Exportiert von",
      exportedAt: "Exportiert am",
      exportSha256: "Export-SHA-256",
      itemsSection: "Zahlungsanweisungen",
      supplier: "Lieferant",
      billNumber: "Rechnungsnummer",
      creditorIban: "Empfänger-IBAN",
      creditorBic: "Empfänger-BIC",
      remittanceInfo: "Verwendungszweck",
      endToEndId: "End-to-End-ID",
      amount: "Betrag",
      openAtPrep: "Offen bei Vorbereitung",
      notYetApproved: "Wartet auf Freigabe",
      notYetExported: "Noch nicht exportiert",
    },
  },
  approve: {
    title: "Zahlungsstapel prüfen",
    titleShort: "Stapel freigeben",
    description:
      "Vier-Augen-Freigabe für einen vorbereiteten Zahlungsstapel. Erfordert einen anderen Unternehmens-Admin als den Ersteller.",
    success: {
      title: "Zahlungsstapel aktualisiert",
      description: "Freigabeentscheidung gespeichert.",
    },
    fields: {
      batchId: {
        label: "Zahlungsstapel",
        description: "Kennung des Zahlungsstapels",
      },
      action: {
        label: "Entscheidung",
        description: "Zahlungsstapel freigeben, ablehnen oder stornieren",
      },
      expectedRevision: {
        label: "Erwartete Revision",
        description: "Revisionsnummer für optimistische Sperre",
      },
      note: {
        label: "Prüfnotiz",
        description: "Optionale Notiz zur Freigabe oder Ablehnung",
        placeholder: "Lieferanten-IBANs und Rechnungsbeträge geprüft",
      },
    },
    response: {
      id: "Stapel-ID",
      batchNumber: "Stapelnummer",
      status: "Status",
      revision: "Revision",
      approvedByUserId: "Freigegeben von",
      approvedAt: "Freigegeben am",
      approvalNote: "Prüfnotiz",
    },
    widget: {
      back: "Zurück",
      submitApprove: "Zahlungsstapel freigeben",
      submitReject: "Zahlungsstapel ablehnen",
      submitCancel: "Zahlungsstapel stornieren",
      makerCheckerNotice:
        "Bei der Freigabe wird erneut geprüft, ob alle Rechnungen noch freigegeben sind und ausreichend offen stehen, und Ihre Benutzer-ID als Prüfer protokolliert.",
      selfApprovalBlocked:
        "Sie haben diesen Stapel vorbereitet. Das Vier-Augen-Prinzip verhindert eine Selbstfreigabe; bitten Sie einen anderen Unternehmens-Admin um Prüfung.",
      batchSummary: "{{batchNumber}} · {{count}} Rechnungen · {{total}}",
      viewBatch: "Zurück zum Stapel",
      exportNow: "Zahlungsdatei exportieren",
    },
  },
  export: {
    title: "Zahlungsdatei exportieren",
    titleShort: "Datei exportieren",
    description:
      "ISO 20022 SEPA pain.001.001.03 XML (EUR) oder strukturierte CSV/JSON-Zahlungsdatei für einen freigegebenen Stapel erzeugen.",
    success: {
      title: "Zahlungsdatei erstellt",
      description: "Zahlungsdatei generiert und Prüfsumme protokolliert.",
    },
    fields: {
      batchId: {
        label: "Zahlungsstapel",
        description: "Kennung des freigegebenen Zahlungsstapels",
      },
      format: {
        label: "Exportformat",
        description:
          "SEPA pain.001.001.03 XML für EUR-Stapel oder CSV/JSON-Übersicht für beliebige Währungen",
      },
    },
    response: {
      batchId: "Stapel-ID",
      batchNumber: "Stapelnummer",
      status: "Status",
      format: "Format",
      fileName: "Dateiname",
      mimeType: "MIME-Typ",
      currency: "Währung",
      itemCount: "Positionen",
      controlSum: "Kontrollsumme",
      sha256: "SHA-256-Prüfsumme",
      content: "Dateiinhalt",
      disclaimer: "Hinweis zum Bank-Upload",
      exportedAt: "Exportiert am",
    },
    widget: {
      back: "Zurück",
      generateButton: "Zahlungsdatei erzeugen",
      downloadButton: "{{fileName}} herunterladen",
      copyButton: "Dateiinhalt kopieren",
      copiedButton: "Kopiert",
      copyFailedButton: "Kopieren fehlgeschlagen",
      previewButton: "Erzeugte Datei ansehen",
      sha256Label: "SHA-256-Prüfsumme",
      fileNameLabel: "Dateiname",
      formatLabel: "Format",
      disclaimerTitle: "Manueller Bank-Upload erforderlich",
      nonEurNotice:
        "Nicht-EUR-Stapel werden als strukturierte CSV- oder JSON-Zahlungsübersicht exportiert.",
      viewBatch: "Zurück zum Stapel",
    },
  },
};
