import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Erinnert",
    success: "Erinnerung",
    already: "Heute wurde schon erinnert.",
    sent: "Erinnerung gesendet an: {{names}}",
    description:
      "Alle, die den Lauf freigeben können, bekommen eine Benachrichtigung in der App, höchstens einmal am Tag.",
    titleShort: "Erinnern",
    title: "An die Freigabe erinnern",
  },
  tags: {
    payment: "zahlung",
    bill: "rechnung",
    ap: "kreditorenbuchhaltung",
    paymentBatch: "zahlungsstapel",
    sepa: "sepa",
  },
  disclaimer:
    "Lade die Datei im Onlinebanking hoch. Prüfe dort die IBANs und Beträge, bevor du bestätigst.",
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
      sepa_pain001: "Bankdatei für Überweisungen (SEPA-XML)",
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
        "Prüfe die Angaben zum Zahlungslauf und versuch es noch einmal.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um Zahlungsläufe zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du hast keine Berechtigung für diese Aktion am Zahlungslauf.",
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
      description: "Prüfe deine Verbindung und versuch es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast deine Änderungen noch nicht gespeichert.",
    },
    emptyItems: "Wähle mindestens eine Rechnung.",
    nothingToPay:
      "Bis {{date}} sind keine freigegebenen Rechnungen in {{currency}} geplant.",
    duplicateBillInRequest:
      "Rechnung {{billId}} ist in diesem Stapel mehrfach aufgeführt.",
    billNotFound:
      "Rechnung {{billId}} wurde in diesem Unternehmen nicht gefunden.",
    billNotApproved:
      "Rechnung {{billNumber}} hat den Status {{status}} und muss vor der Aufnahme in einen Zahlungsstapel freigegeben sein.",
    mixedCurrencies:
      "Bezahle Rechnungen in {{first}} und {{other}} in getrennten Zahlungsläufen.",
    billZeroOpenAmount:
      "Rechnung {{billNumber}} ist schon vollständig bezahlt.",
    amountExceedsOpen:
      "Der angeforderte Betrag {{requested}} für Rechnung {{billNumber}} übersteigt den offenen Betrag von {{open}}.",
    billInActiveBatch:
      "Rechnung {{billNumber}} ist schon im Zahlungslauf {{batchNumber}}.",
    missingDebtorIban:
      "Das Konto für die Zahlung fehlt. Hinterlege deine IBAN beim Unternehmen unter „Zahlungseinstellungen“.",
    invalidDebtorIban:
      "Deine IBAN {{iban}} ist ungültig. Prüfe sie auf Tippfehler.",
    invalidDebtorBic: "Auftraggeber-BIC {{bic}} ist ungültig.",
    missingCreditorIban:
      "Gib für Rechnung {{billNumber}} die IBAN des Lieferanten ein.",
    invalidCreditorIban:
      "Die IBAN {{iban}} des Lieferanten auf Rechnung {{billNumber}} ist ungültig. Prüfe sie auf Tippfehler.",
    invalidCreditorBic:
      "Empfänger-BIC {{bic}} für Rechnung {{billNumber}} ist ungültig.",
    selfApprovalForbidden:
      "Du hast diesen Zahlungslauf erstellt. Jemand anderes im Unternehmen muss ihn freigeben.",
    staleRevision:
      "Jemand hat diesen Zahlungslauf geändert (Version {{expected}}, jetzt {{current}}). Lade die Seite neu.",
    invalidStatusTransition:
      "Aktion {{action}} ist im Stapelstatus {{status}} nicht zulässig.",
    billChangedSincePrep:
      "Rechnung {{billNumber}} ist nicht mehr zahlbar (Status {{status}}, offener Betrag {{open}}, Stapelbetrag {{amount}}).",
    exportRequiresApproved:
      "Der Zahlungsstapel muss vor dem Export freigegeben sein (aktueller Status: {{status}}).",
    sepaRequiresEur:
      "Die Bankdatei (SEPA) gibt es nur für Euro. Wähle für {{currency}} CSV oder JSON.",
    invalidExecutionDate: "Wähle den Tag, an dem die Bank überweisen soll.",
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
      suppliers: "Lieferanten",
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
        "Wähle freigegebene Rechnungen aus und erstelle eine Datei für deine Bank.",
      itemsCount: "Rechnungen: {{count}}",
      executionDate: "Zahlung am {{date}}",
    },
  },
  create: {
    title: "Neuer Zahlungslauf",
    titleShort: "Neuer Zahlungslauf",
    description:
      "Wähle die Rechnungen, die du zusammen bezahlen willst. Eine zweite Person gibt den Zahlungslauf frei. Danach kannst du die Bankdatei herunterladen.",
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
        placeholder: "Aus deinen Unternehmensdaten",
      },
      debtorIban: {
        label: "Deine IBAN",
        description: "IBAN des Kontos, von dem das Geld abgeht",
        placeholder: "Aus deinen Unternehmensdaten",
      },
      debtorBic: {
        label: "Dein BIC",
        description: "Optionaler SWIFT/BIC-Code der zahlenden Bank",
        placeholder: "Aus deinen Unternehmensdaten",
      },
      selectedBillIds: {
        description:
          "Nur diese Rechnungen, egal wann sie geplant sind. Leer nimmt alles, was bis zum Zahltag geplant ist.",
      },
      billIds: {
        label: "Freigegebene Rechnungs-IDs",
        description:
          "Optionale Liste freigegebener Rechnungs-IDs mit gespeicherten Bankdaten",
      },
      paymentCurrency: {
        label: "Währung",
        description:
          "Ein Zahlungslauf je Währung. Leer heißt Unternehmenswährung.",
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
          "Vorerst nur für dich. Es geht keine Freigabeanfrage raus.",
      },
      dryRun: {
        label: "Nur prüfen, nicht speichern",
        description: "Zeigt, ob alle Rechnungen und Kontonummern stimmen.",
      },
    },
    response: {
      skipped: "Nicht aufgenommen",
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
      nextPayable:
        "Heute ist keine Rechnung dran. Die nächste ist für den {{date}} geplant, deshalb steht dieser Tag schon drin.",
      summary: "Rechnungen: {{count}} · {{amount}}",
      accountsMissing:
        "Bei diesen Rechnungen fehlt noch das Bankkonto. Hake eine an und trag die IBAN ein.",
      payNext: "Stattdessen die nächste am {{date}} bezahlen",
      plannedLater: "Erst später geplant: {{count}}",
      enterAccount:
        "Für {{supplier}} ist kein Bankkonto hinterlegt. Trag die IBAN hier für diesen Lauf ein oder speichere sie beim Lieferanten.",
      bankDetails: "Bankdaten und Verwendungszweck",
      moreOptions: "Anderes Konto, Entwurf oder nur prüfen",
      noOpenBills: "Du hast keine offenen Lieferantenrechnungen.",
      back: "Zurück",
      billsSection: "Welche Rechnungen willst du bezahlen?",
      selectCompanyFirst:
        "Wähle ein Unternehmen, um seine freigegebenen Rechnungen zu sehen.",
      noDueDate: "Keine Fälligkeit hinterlegt",
      assignedRun: "Schon in Zahlungslauf {{batchNumber}}",
      creditorIban: "IBAN des Lieferanten",
      creditorBic: "BIC des Lieferanten",
      remittanceInfo: "Verwendungszweck",
      submitButton: "Zahlungslauf erstellen",
      dryRunTitle: "Alles in Ordnung",
      dryRunMessage:
        "{{count}} Rechnungen, zusammen {{total}}. Die Auswahl ist noch ungespeichert. Erstelle unten den Zahlungslauf.",
      idempotentReplay:
        "Bestehender Stapel für diesen Idempotenzschlüssel zurückgegeben.",
      viewBatch: "Zahlungslauf öffnen",
      savedAccount: "Beim Lieferanten hinterlegt",
      missingAccount: "Fehlt, hier eintragen",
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
      giveAccess: "Zugang geben",
      soleApproverBody:
        "Außer dir gibt es im Unternehmen keinen Inhaber oder Admin. Soll eine zweite Person Zahlungen prüfen, gib jemandem aus dem Team Zugang.",
      soleApproverTitle: "Du gibst diesen Lauf selbst frei",
      approvers: "Freigeben können: {{names}}.",
      currentOpenAmount: "Jetzt offen",
      balanceComparison:
        "Bei Erstellung offen: {{before}} · Jetzt offen: {{now}}",
      balanceWarning: "Dieser Lauf zahlt zu viel",
      balanceDifference:
        "{{bills}}: Im Lauf stehen {{saved}}, offen sind nur noch {{open}}. Das sind {{difference}} zu viel. Brich den Lauf ab und erstelle ihn mit den offenen Beträgen neu.",
      createAgain: "Mit offenen Beträgen neu erstellen",
      exportFormatHint: "Dateiformat: {{format}}.",
      sepaExportExplanation:
        "Mit dieser Bankdatei kannst du mehrere Überweisungen auf einmal ins Onlinebanking übernehmen.",
      exportAfterApproval: "Nach der Freigabe kannst du die Datei erstellen.",
      back: "Zurück",
      submit: "Anzeigen",
      reviewAndApprove: "Prüfen und freigeben",
      exportFile: "Bankdatei holen",
      selfApprovalNoticeTitle: "Jemand anderes muss freigeben",
      selfApprovalNoticeBody:
        "Du hast diesen Zahlungslauf erstellt. Jemand anderes prüft ihn, danach bekommst du die Datei für die Bank.",
      metricTotal: "Summe",
      metricExecutionDate: "Zahlen am",
      metricRevision: "Version",
      detailsSection: "Zahlung",
      debtorName: "Kontoinhaber",
      debtorIban: "Konto für die Zahlung",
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
          "Die Version, die du geprüft hast. Wurde der Zahlungslauf seitdem geändert, wird er nicht freigegeben.",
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
      selfApprovalAllowed:
        "Außer dir darf im Unternehmen niemand freigeben, deshalb gibst du deinen Lauf selbst frei. Prüfe Beträge und Konten noch einmal.",
      cancelledBody:
        "Es wurde nichts bezahlt. Die Rechnungen sind frei für einen neuen Lauf.",
      cancelled: "{{batchNumber}} ist abgebrochen",
      cancelReasonExample: "Die Beträge stimmen nicht mehr",
      cancelReason: "Warum du abbrichst",
      cancelFreesBody:
        "Es wird nichts bezahlt. Danach kannst du die Rechnungen in einen neuen Lauf aufnehmen.",
      cancelFrees: "Diese Rechnungen werden wieder frei",
      keepRun: "Lauf behalten",
      back: "Zurück",
      submitApprove: "Freigeben",
      submitReject: "Ablehnen",
      submitCancel: "Zahlungslauf abbrechen",
      makerCheckerNotice:
        "Vor der Freigabe wird nochmals geprüft, ob jede Rechnung offen und freigegeben ist.",
      whoCanApprove: "Wer kann freigeben?",
      selfApprovalBlocked:
        "Du hast diesen Zahlungslauf erstellt. Jemand anderes im Unternehmen muss ihn freigeben.",
      batchSummary: "{{batchNumber}} · Rechnungen: {{count}} · {{total}}",
      viewBatch: "Zurück zum Zahlungslauf",
      exportNow: "Bankdatei holen",
    },
  },
  export: {
    title: "Bankdatei holen",
    titleShort: "Bankdatei holen",
    description:
      "Lade die Datei herunter, um sie im Onlinebanking hochzuladen.",
    success: {
      title: "Die Datei ist fertig",
      description:
        "Lade die Datei im Onlinebanking hoch. Prüfe dort die IBANs und Beträge, bevor du bestätigst.",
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
