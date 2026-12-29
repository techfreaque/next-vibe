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
    "Laden Sie die Datei in Ihrem Onlinebanking hoch. Prüfen Sie dort IBANs und Beträge, bevor Sie bestätigen.",
  enums: {
    batchStatus: {
      DRAFT: "Entwurf",
      PENDING_APPROVAL: "Wartet auf Freigabe",
      APPROVED: "Freigegeben",
      EXPORTED: "Exportiert",
      CANCELLED: "Storniert",
    },
    approvalAction: {
      approve: "Freigeben",
      reject: "Ablehnen",
      cancel: "Zahlungslauf abbrechen",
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
    emptyItems: "Wählen Sie mindestens eine Rechnung aus.",
    duplicateBillInRequest:
      "Rechnung {{billId}} ist in diesem Stapel mehrfach aufgeführt.",
    billNotFound:
      "Rechnung {{billId}} wurde in diesem Unternehmen nicht gefunden.",
    billNotApproved:
      "Rechnung {{billNumber}} hat den Status {{status}} und muss vor der Aufnahme in einen Zahlungsstapel freigegeben sein.",
    mixedCurrencies:
      "Bezahlen Sie Rechnungen in {{first}} und {{other}} in getrennten Läufen.",
    billZeroOpenAmount:
      "Rechnung {{billNumber}} ist schon vollständig bezahlt.",
    amountExceedsOpen:
      "Der angeforderte Betrag {{requested}} für Rechnung {{billNumber}} übersteigt den offenen Betrag von {{open}}.",
    billInActiveBatch:
      "Rechnung {{billNumber}} ist schon im Zahlungslauf {{batchNumber}}.",
    missingDebtorIban:
      "Wir wissen nicht, von welchem Konto bezahlt werden soll. Geben Sie Ihre IBAN hier ein oder hinterlegen Sie sie einmal in den Zahlungseinstellungen.",
    invalidDebtorIban:
      "Ihre IBAN {{iban}} ist ungültig. Prüfen Sie sie auf Tippfehler.",
    invalidDebtorBic: "Auftraggeber-BIC {{bic}} ist ungültig.",
    missingCreditorIban:
      "Geben Sie die IBAN des Lieferanten für Rechnung {{billNumber}} ein.",
    invalidCreditorIban:
      "Die IBAN {{iban}} des Lieferanten bei Rechnung {{billNumber}} ist ungültig. Prüfen Sie sie auf Tippfehler.",
    invalidCreditorBic:
      "Empfänger-BIC {{bic}} für Rechnung {{billNumber}} ist ungültig.",
    selfApprovalForbidden:
      "Sie haben diesen Lauf erstellt. Jemand anderes im Unternehmen muss ihn freigeben.",
    staleRevision:
      "Jemand hat diesen Lauf inzwischen geändert (Version {{expected}}, jetzt {{current}}). Laden Sie die Seite neu.",
    invalidStatusTransition:
      "Aktion {{action}} ist im Stapelstatus {{status}} nicht zulässig.",
    billChangedSincePrep:
      "Rechnung {{billNumber}} ist nicht mehr zahlbar (Status {{status}}, offener Betrag {{open}}, Stapelbetrag {{amount}}).",
    exportRequiresApproved:
      "Der Zahlungsstapel muss vor dem Export freigegeben sein (aktueller Status: {{status}}).",
    sepaRequiresEur:
      "Die Bankdatei (SEPA) gibt es nur für Euro. Wählen Sie für {{currency}} CSV oder JSON.",
    invalidExecutionDate:
      "Wählen Sie den Tag, an dem die Bank überweisen soll.",
  },
  list: {
    title: "Zahlungsläufe",
    titleShort: "Zahlungsläufe",
    description:
      "Mehrere Lieferantenrechnungen mit einer Bankdatei bezahlen. Vorher gibt eine zweite Person sie frei.",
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
        placeholder: "Alle Währungen",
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
      batchNumber: "Zahlungslauf",
      status: "Status",
      currency: "Währung",
      controlSum: "Gesamt",
      itemCount: "Rechnungen",
      requestedExecutionDate: "Zahlung am",
      debtorIban: "Von Konto",
      revision: "Revision",
      createdAt: "Erstellt",
    },
    widget: {
      prepareBatch: "Neuer Zahlungslauf",
      emptyTitle: "Noch keine Zahlungsläufe",
      emptyMessage:
        "Wählen Sie freigegebene Rechnungen aus und erhalten Sie eine Datei für Ihre Bank.",
      itemsCount: "{{count}} Rechnungen",
      executionDate: "Zahlung am {{date}}",
    },
  },
  create: {
    title: "Neuer Zahlungslauf",
    titleShort: "Neuer Zahlungslauf",
    description:
      "Wählen Sie die Rechnungen, die Sie zusammen bezahlen. Eine zweite Person gibt den Lauf frei, dann erhalten Sie die Bankdatei.",
    success: {
      title: "Zahlungslauf gespeichert",
      description:
        "Noch ist nichts bezahlt. Als Nächstes gibt eine zweite Person den Lauf frei.",
    },
    fields: {
      companyId: {
        label: "Unternehmen",
        description:
          "Unternehmen, das die ausgewählten Lieferantenrechnungen bezahlt",
      },
      requestedExecutionDate: {
        label: "Bezahlen am",
        description: "An diesem Tag soll die Bank überweisen.",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Kontoinhaber",
        description: "Kontoinhaber (Standard: Bankprofil des Unternehmens)",
        placeholder: "Aus Ihren Unternehmensdaten",
      },
      debtorIban: {
        label: "Ihre IBAN",
        description: "Zahlendes Bankkonto (Mod-97-geprüft)",
        placeholder: "Aus Ihren Unternehmensdaten",
      },
      debtorBic: {
        label: "Ihr BIC",
        description: "Optionaler SWIFT/BIC-Code der zahlenden Bank",
        placeholder: "Aus Ihren Unternehmensdaten",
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
        description: "Vorerst nur für Sie, ohne Freigabe anzufordern.",
      },
      dryRun: {
        label: "Nur prüfen, nicht speichern",
        description: "Zeigt, ob alle Rechnungen und Kontonummern stimmen.",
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
      debtorSection: "Von einem anderen Konto bezahlen",
      billsSection: "Welche Rechnungen möchten Sie bezahlen?",
      selectCompanyFirst:
        "Wählen Sie ein Unternehmen, um dessen freigegebene Rechnungen zu sehen.",
      noApprovedBills:
        "Keine freigegebenen Rechnungen. Geben Sie zuerst eine Lieferantenrechnung frei.",
      selectBill: "Aufnehmen",
      creditorIban: "IBAN des Lieferanten",
      creditorBic: "BIC des Lieferanten",
      remittanceInfo: "Verwendungszweck",
      amount: "Zahlbetrag",
      summaryTitle: "Summe",
      selectedCount: "Rechnungen",
      controlSum: "Zu zahlen",
      currencyLabel: "Stapelwährung",
      submitButton: "Zahlungslauf erstellen",
      dryRunTitle: "Alles in Ordnung",
      dryRunMessage:
        "Rechnungen: {{count}}, zusammen {{total}}. Noch ist nichts gespeichert. Erstellen Sie den Zahlungslauf unten.",
      idempotentReplay:
        "Bestehender Stapel für diesen Idempotenzschlüssel zurückgegeben.",
      viewBatch: "Zahlungslauf öffnen",
      prepareAnother: "Weiteren Stapel vorbereiten",
      billTotalLabel: "Rechnungssumme: {{amount}}",
      noGlMutationNotice:
        "Die Vorbereitung eines Zahlungsstapels verändert weder Kreditorensalden noch Hauptbuchbuchungen.",
      savedAccount: "Beim Lieferanten hinterlegt",
    },
  },
  get: {
    title: "Zahlungslauf",
    titleShort: "Zahlungslauf",
    description:
      "Welche Rechnungen zusammen bezahlt werden, von welchem Konto und wer freigegeben hat.",
    success: {
      title: "Zahlungslauf geladen",
      description: "Zahlungslauf geladen",
    },
    fields: {
      batchId: {
        label: "Zahlungslauf",
        description: "Der Zahlungslauf, um den es geht.",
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
      submit: "Anzeigen",
      reviewAndApprove: "Prüfen und freigeben",
      exportFile: "Bankdatei holen",
      selfApprovalNoticeTitle: "Jemand anderes muss freigeben",
      selfApprovalNoticeBody:
        "Sie haben diesen Lauf erstellt. Ein anderer Inhaber oder Admin des Unternehmens prüft ihn, danach bekommen Sie die Datei für die Bank.",
      metricTotal: "Summe",
      metricExecutionDate: "Zahlen am",
      metricRevision: "Version",
      detailsSection: "Zahlung",
      debtorName: "Kontoinhaber",
      debtorIban: "Bezahlt von",
      debtorBic: "BIC",
      preparedBy: "Erstellt von",
      approvedBy: "Freigegeben von",
      approvalNote: "Notiz",
      exportedBy: "Bankdatei erstellt von",
      exportSha256: "Prüfsumme der Datei",
      itemsSection: "Rechnungen in diesem Lauf",
      supplier: "Lieferant",
      billNumber: "Rechnung",
      creditorIban: "Konto des Lieferanten",
      creditorBic: "Empfänger-BIC",
      remittanceInfo: "Verwendungszweck",
      endToEndId: "End-to-End-ID",
      amount: "Betrag",
      openAtPrep: "Offen bei Vorbereitung",
    },
  },
  approve: {
    title: "Zahlungslauf freigeben oder ablehnen",
    titleShort: "Freigeben",
    description:
      "Freigeben muss jemand anderes als die Person, die den Lauf erstellt hat.",
    success: {
      title: "Entscheidung gespeichert",
      description: "Entscheidung gespeichert",
    },
    fields: {
      batchId: {
        label: "Zahlungslauf",
        description: "Der Zahlungslauf, um den es geht.",
      },
      action: {
        label: "Entscheidung",
        description:
          "Nach Ablehnen oder Stornieren sind die Rechnungen wieder frei für einen anderen Lauf.",
      },
      expectedRevision: {
        label: "Version",
        description:
          "Die Version, die Sie gesehen haben. Wurde der Lauf seitdem geändert, wird nichts freigegeben.",
      },
      note: {
        label: "Notiz",
        description: "Optional. Bleibt beim Zahlungslauf gespeichert.",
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
      submitApprove: "Freigeben",
      submitReject: "Ablehnen",
      submitCancel: "Zahlungslauf abbrechen",
      makerCheckerNotice:
        "Vor der Freigabe wird nochmals geprüft, ob jede Rechnung offen und freigegeben ist.",
      selfApprovalBlocked:
        "Sie haben diesen Lauf erstellt. Jemand anderes im Unternehmen muss ihn freigeben.",
      batchSummary: "{{batchNumber}} · {{count}} Rechnungen · {{total}}",
      viewBatch: "Zurück zum Zahlungslauf",
      exportNow: "Bankdatei holen",
    },
  },
  export: {
    title: "Bankdatei holen",
    titleShort: "Bankdatei holen",
    description: "Holen Sie die Datei, die Sie im Online-Banking hochladen.",
    success: {
      title: "Die Datei ist fertig",
      description:
        "Laden Sie die Datei in Ihrem Onlinebanking hoch. Prüfen Sie dort IBANs und Beträge, bevor Sie bestätigen.",
    },
    fields: {
      batchId: {
        label: "Zahlungslauf",
        description: "Der Zahlungslauf, um den es geht.",
      },
      format: {
        label: "Dateityp",
        description:
          "Für Euro-Zahlungen nehmen Banken SEPA-XML an. CSV und JSON gehen für jede Währung.",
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
      itemCount: "Rechnungen",
      controlSum: "Summe",
      sha256: "SHA-256-Prüfsumme",
      content: "Dateiinhalt",
      disclaimer: "Hinweis zum Bank-Upload",
      exportedAt: "Exportiert am",
    },
    widget: {
      back: "Zurück",
      generateButton: "Datei erstellen",
      downloadButton: "{{fileName}} herunterladen",
      copyButton: "Dateiinhalt kopieren",
      copiedButton: "Kopiert",
      copyFailedButton: "Kopieren fehlgeschlagen",
      previewButton: "Inhalt der Datei anzeigen",
      sha256Label: "Prüfsumme der Datei",
      fileNameLabel: "Dateiname",
      formatLabel: "Format",
      disclaimerTitle: "Noch ist nichts bezahlt",
      nonEurNotice: "SEPA-XML geht nur für Zahlungsläufe in Euro.",
      viewBatch: "Zurück zum Zahlungslauf",
    },
  },
};
