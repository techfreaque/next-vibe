import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Erinnert",
    success: "Erinnerung",
    already: "Heute wurde schon erinnert.",
    sent: "Erinnerung gesendet an: {{names}}",
    description:
      "Alle, die den Lauf freigeben können, bekommen eine Benachrichtigung in der App, höchstens einmal am Tag.",
    titleShort: "In der App erinnern",
    title: "An die Freigabe erinnern",
  },
  tags: {
    payment: "zahlung",
    bill: "rechnung",
    ap: "kreditorenbuchhaltung",
    paymentBatch: "zahlungslauf",
    sepa: "sepa",
  },
  disclaimer:
    "Lade die Datei im Onlinebanking hoch. Prüfe dort die IBANs und Beträge, bevor du bestätigst.",
  enums: {
    batchStatus: {
      DRAFT: "Entwurf",
      PENDING_APPROVAL: "Wartet auf Freigabe",
      APPROVED: "Freigegeben",
      EXPORTED: "Bankdatei erstellt",
      CANCELLED: "Abgebrochen",
      PAID: "Bezahlt",
    },
    approvalAction: {
      approve: "Freigeben",
      reject: "Zurückgeben",
      cancel: "Zahlungslauf abbrechen",
      submit: "Zur Freigabe geben",
      update: "Lauf aktualisieren",
      paid: "Als bezahlt eintragen",
    },
    exportFormat: {
      sepa_pain001: "Bankdatei für Überweisungen (SEPA-XML)",
      csv: "CSV-Zahlungsübersicht",
      json: "JSON-Zahlungsübersicht",
    },
  },
  errors: {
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
      description: "Zahlungslauf oder Rechnung wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description: "Der Status des Zahlungslaufs verhindert diese Aktion.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Der Zahlungslauf konnte nicht verarbeitet werden. Bitte erneut versuchen.",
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
      "Rechnung {{billId}} ist in diesem Lauf mehrfach aufgeführt.",
    billNotFound:
      "Rechnung {{billId}} wurde in diesem Unternehmen nicht gefunden.",
    mixedCurrencies:
      "Bezahle Rechnungen in {{first}} und {{other}} in getrennten Zahlungsläufen.",
    missingDebtorIban:
      "Das Konto für die Zahlung fehlt. Hinterlege deine IBAN beim Unternehmen unter „Zahlungseinstellungen“.",
    invalidDebtorIban:
      "Deine IBAN {{iban}} ist ungültig. Prüfe sie auf Tippfehler.",
    invalidDebtorBic: "Auftraggeber-BIC {{bic}} ist ungültig.",
    invalidCreditorIban:
      "Die IBAN {{iban}} des Lieferanten auf Rechnung {{billNumber}} ist ungültig. Prüfe sie auf Tippfehler.",
    invalidCreditorBic:
      "Empfänger-BIC {{bic}} für Rechnung {{billNumber}} ist ungültig.",
    selfApprovalForbidden:
      "Du hast diesen Zahlungslauf erstellt. Jemand anderes im Unternehmen muss ihn freigeben.",
    staleRevision:
      "Jemand hat diesen Zahlungslauf inzwischen geändert. Lade die Seite neu und sieh ihn dir noch einmal an.",
    invalidStatusTransition: "Das geht in diesem Zustand nicht: {{status}}.",
    exportRequiresApproved:
      "Die Bankdatei gibt es nach der Freigabe. Jetzt ist der Lauf: {{status}}.",
    sepaRequiresEur:
      "Die Bankdatei (SEPA) gibt es nur für Euro. Wähle für {{currency}} CSV oder JSON.",
    invalidExecutionDate: "Wähle den Tag, an dem die Bank überweisen soll.",
    solveFirst: "Kläre zuerst das hier. {{bills}}",
    nothingLeft:
      "Von diesen Rechnungen lässt sich keine mehr bezahlen. Brich den Lauf ab.",
    paidInFuture:
      "Dieser Tag liegt in der Zukunft. Wähle den Tag, an dem die Bank bezahlt hat.",
    notBooked:
      "{{bill}} ließ sich nicht als bezahlt eintragen: {{reason}} Die Rechnungen davor sind eingetragen. Drück noch einmal, um weiterzumachen.",
  },
  list: {
    title: "Zahlungsläufe",
    titleShort: "Zahlungsläufe",
    description:
      "Mehrere Lieferantenrechnungen mit einer Bankdatei bezahlen. Vorher gibt eine zweite Person sie frei. Arbeitest du allein, gibst du sie selbst frei.",
    success: {
      title: "Zahlungsläufe geladen",
      description: "Zahlungsläufe erfolgreich abgerufen.",
    },
    fields: {
      billIds: {
        label: "Rechnungen",
        description: "Nur Läufe, die eine dieser Rechnungen noch bezahlen",
      },
      companyId: {
        label: "Unternehmen",
        description: "Zahlungsläufe nach Unternehmen filtern",
      },
      status: {
        label: "Status",
        description: "Zahlungsläufe nach Freigabestatus filtern",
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
        description: "Anzahl der Läufe pro Seite",
      },
    },
    response: {
      suppliers: "Lieferanten",
      totalCount: "Zahlungsläufe insgesamt",
      batches: "Zahlungsläufe",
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
    search: {
      label: "Suche",
      placeholder: "Lieferant, Rechnung oder Laufnummer",
      description:
        "Findet Läufe nach Lieferant, Rechnungsnummer oder Laufnummer.",
    },
  },
  create: {
    title: "Neuer Zahlungslauf",
    titleShort: "Neuer Zahlungslauf",
    description:
      "Wähle die Rechnungen, die du zusammen bezahlen willst. Eine zweite Person gibt den Zahlungslauf frei. Arbeitest du allein, gibst du ihn selbst frei. Danach lädst du die Bankdatei herunter.",
    success: {
      title: "Zahlungslauf gespeichert",
      description:
        "Noch ist nichts bezahlt. Im Lauf steht, was als Nächstes kommt.",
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
      batchId: {
        label: "Diesen Lauf ändern",
        description:
          "Ändert einen bestehenden Lauf, statt einen neuen anzulegen. Ein freigegebener Lauf braucht danach eine neue Freigabe.",
      },
    },
    response: {
      skipped: "Nicht aufgenommen",
      id: "Lauf-ID",
      batchNumber: "Laufnummer",
      status: "Status",
      currency: "Währung",
      itemCount: "Positionen",
      controlSum: "Kontrollsumme",
      revision: "Revision",
      dryRun: "Testlauf",
      idempotentReplay: "Bestehender Zahlungslauf zurückgegeben",
    },
    widget: {
      nextPayable:
        "Heute ist keine Rechnung dran. Die nächste ist für den {{date}} geplant, deshalb steht dieser Tag schon drin.",
      summary: "Rechnungen: {{count}} · {{amount}}",
      alsoPayable: "Auch schon zahlbar: {{count}}",
      moreOptions: "Von einem anderen Konto bezahlen",
      noOpenBills: "Du hast keine offenen Lieferantenrechnungen.",
      back: "Zurück",
      billsSection: "Welche Rechnungen willst du bezahlen?",
      selectCompanyFirst:
        "Wähle ein Unternehmen, um seine freigegebenen Rechnungen zu sehen.",
      noDueDate: "Keine Fälligkeit hinterlegt",
      remittanceInfo: "Verwendungszweck",
      submitButton: "Zur Freigabe geben",
      dryRunTitle: "Alles in Ordnung. Noch ist nichts gespeichert.",
      dryRunMessage: "Rechnungen: {{count}}, zusammen {{total}}.",
      idempotentReplay:
        "Bestehender Zahlungslauf für diesen Idempotenzschlüssel zurückgegeben.",
      viewBatch: "Zahlungslauf öffnen",
      saveDraft: "Als Entwurf speichern",
      checkOnly: "Nur prüfen",
      editTitle: "Zahlungslauf ändern",
      solveFirst: "Vorher klären: {{count}}",
      solveFirstHint:
        "Sobald das geklärt ist, können diese Rechnungen mit in den Lauf.",
      inRun: "Schon in einem Zahlungslauf: {{count}}",
      purpose: "Verwendungszweck ändern",
      tickedInRun:
        "Schon in einem anderen Zahlungslauf, deshalb nicht in diesem: {{count}}",
      tickedUnknown:
        "Angekreuzte Rechnungen, die hier nicht zahlbar sind: {{count}}. Sie sind bezahlt, noch nicht freigegeben oder gehören zu einem anderen Unternehmen.",
      tickedNone:
        "Von deinen angekreuzten Rechnungen bleibt für diesen Lauf keine übrig.",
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
      id: "Lauf-ID",
      batchNumber: "Laufnummer",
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
      discount: "Skonto",
      discountUntil: "Skonto bis",
      discountNote: "{{amount}} Skonto abgezogen, gültig bis {{date}}",
      balanceComparison:
        "Bei Erstellung offen: {{before}} · Jetzt offen: {{now}}",
      createAgain: "Mit offenen Beträgen neu erstellen",
      exportFormatHint: "Dateiformat: {{format}}.",
      back: "Zurück",
      submit: "Anzeigen",
      reviewAndApprove: "Prüfen und freigeben",
      exportFile: "Bankdatei holen",
      selfApprovalNoticeTitle: "Jemand anderes muss freigeben",
      selfApprovalNoticeBody:
        "Du hast diesen Zahlungslauf erstellt. Jemand anderes prüft ihn, danach bekommst du die Datei für die Bank.",
      metricTotal: "Summe",
      metricExecutionDate: "Zahlen am",
      detailsSection: "Zahlung",
      debtorName: "Kontoinhaber",
      debtorIban: "Konto für die Zahlung",
      debtorBic: "BIC",
      preparedBy: "Erstellt von",
      approvedBy: "Freigegeben von",
      approvalNote: "Notiz",
      exportedBy: "Bankdatei erstellt von",
      itemsSection: "Rechnungen in diesem Lauf",
      supplier: "Lieferant",
      billNumber: "Rechnung",
      creditorIban: "Konto des Lieferanten",
      creditorBic: "Empfänger-BIC",
      remittanceInfo: "Verwendungszweck",
      endToEndId: "End-to-End-ID",
      amount: "Betrag",
      openAtPrep: "Offen bei Vorbereitung",
      edit: "Bearbeiten",
      cancel: "Lauf abbrechen",
      problemsTitle: "Das musst du zuerst klären",
      problemsBody:
        "Solange hier etwas nicht stimmt, geht mit diesem Lauf kein Geld raus.",
      updateHint:
        "Beim Aktualisieren kommen die heutigen Bankkonten und offenen Beträge in den Lauf. Bezahlte Rechnungen fallen raus.",
      draftTitle: "Das ist ein Entwurf",
      draftBody: "Noch wurde niemand um die Freigabe gebeten.",
      returnedTitle: "{{name}} hat den Lauf zurückgegeben",
      returnedBody:
        "Ändere, was nötig ist, und gib ihn dann wieder zur Freigabe.",
      approveTitle: "Dieser Lauf wartet auf deine Freigabe",
      approveBody: "Vergleiche Beträge und Bankkonten mit den Rechnungen.",
      waitingTitle: "Wartet auf Freigabe",
      approvedTitle: "Freigegeben. Hol jetzt die Datei für deine Bank",
      approvedBody:
        "Du lädst sie im Onlinebanking hoch. Geld fließt erst, wenn du dort bestätigst.",
      exportedTitle: "Lade die Datei bei deiner Bank hoch",
      exportedBody:
        "Hat die Bank bezahlt, trag den Lauf hier als bezahlt ein. Gleichst du stattdessen die Bankbuchungen ab, wird er von selbst zu „Bezahlt“.",
      paidTitle: "Alle Rechnungen in diesem Lauf sind bezahlt",
      cancelledTitle: "Dieser Lauf ist abgebrochen",
      cancelledBody: "Die Rechnungen sind frei für einen neuen Lauf.",
      fileAgain: "Datei noch einmal holen",
      returnedBy: "Zurückgegeben von",
      paidOn: "Bezahlt am",
      paidTitleOn: "Seit {{date}} sind alle Rechnungen in diesem Lauf bezahlt",
      draftSoleBody:
        "Nur du kannst hier freigeben. Deshalb machst du beide Schritte selbst: zur Freigabe geben, dann prüfen und freigeben.",
      cancelledSettled:
        "Alle Rechnungen darin wurden anders beglichen. Es ist nichts mehr zu zahlen.",
    },
  },
  approve: {
    title: "Prüfen und freigeben",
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
          "Zurückgeben macht den Lauf wieder zum Entwurf. Abbrechen gibt die Rechnungen frei.",
      },
      expectedRevision: {
        label: "Version",
        description:
          "Die Version, die du geprüft hast. Wurde der Zahlungslauf seitdem geändert, wird er nicht freigegeben.",
      },
      note: {
        label: "Notiz",
        description: "Optional. Bleibt beim Zahlungslauf gespeichert.",
        placeholder: "Was du geprüft hast oder was sich ändern muss",
      },
      paidOn: {
        label: "Bezahlt am",
        description: "Der Tag, an dem die Bank überwiesen hat.",
      },
    },
    response: {
      id: "Lauf-ID",
      batchNumber: "Laufnummer",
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
      submitReject: "Zurückgeben",
      submitCancel: "Zahlungslauf abbrechen",
      makerCheckerNotice:
        "Vor der Freigabe wird nochmals geprüft, ob jede Rechnung offen und freigegeben ist.",
      whoCanApprove: "Wer kann freigeben?",
      selfApprovalBlocked:
        "Du hast diesen Zahlungslauf erstellt. Jemand anderes im Unternehmen muss ihn freigeben.",
      batchSummary: "{{batchNumber}} · Rechnungen: {{count}} · {{total}}",
      viewBatch: "Zurück zum Zahlungslauf",
      exportNow: "Bankdatei holen",
      paidBody:
        "Jede Rechnung in diesem Lauf wird als von deinem Bankkonto bezahlt gebucht.",
      cancelExported:
        "Brich nur ab, wenn du die Datei nie hochgeladen hast. Hat die Bank sie schon, geht das Geld trotzdem raus.",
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
      batchId: "Lauf-ID",
      batchNumber: "Laufnummer",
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
  payDay: {
    over: "Der {{day}} ist vorbei. Die Bank zahlt frühestens heute.",
    moved: "Der {{day}} ist vorbei, deshalb steht hier jetzt heute.",
    short: "Tag ist vorbei",
  },
  fileAgain: {
    title: "Diese Datei gab es schon einmal",
    body: "Hat die Bank die Datei schon, lade sie nicht noch einmal hoch. Sonst zahlt sie doppelt.",
  },
  inRun: {
    open: "Diese Rechnung ist im Zahlungslauf {{batchNumber}}. Willst du sie anders bezahlen, nimm sie dort zuerst heraus.",
    atBank:
      "Die Bankdatei des Zahlungslaufs {{batchNumber}} mit dieser Rechnung ist schon erstellt. Trage den Lauf als bezahlt ein. Wurde die Datei nie hochgeladen, brich den Lauf zuerst ab.",
    label: "Im Zahlungslauf {{batchNumber}}",
    lowers:
      "Diese Rechnung ist im Zahlungslauf {{batchNumber}}. Sobald das gebucht ist, zahlt der Lauf nur noch, was offen ist. Ist nichts mehr offen, fällt die Rechnung aus dem Lauf.",
    approveAgain:
      "Der Lauf ist schon freigegeben. Weil sich sein Betrag ändert, muss ihn jemand noch einmal freigeben.",
    creditAtBank:
      "Die Bankdatei des Zahlungslaufs {{batchNumber}} zahlt diese Rechnung schon voll. Die Gutschrift ändert das nicht mehr: Sie bleibt frei für eine andere Rechnung dieses Lieferanten oder eine Rückzahlung.",
    bank: "Diese Rechnung ist auch im Zahlungslauf {{batchNumber}}, den noch keine Bank hat. Der Auszug zeigt, dass dieses Geld schon weg ist. Nach dem Speichern zahlt der Lauf nur noch, was offen ist. Ist nichts mehr offen, fällt die Rechnung aus dem Lauf.",
    bankPaid:
      "Der Zahlungslauf {{batchNumber}} zahlt diese Rechnung, seine Bankdatei ist schon erstellt. Diese Zeile ist die Zahlung daraus.",
    add: "In einen Zahlungslauf",
  },
  problems: {
    otherRun: "Schon im Zahlungslauf {{batchNumber}}.",
    paid: "Ist schon bezahlt.",
    alreadyPaid: "Laut Beleg schon bezahlt.",
    held: "Zurückgestellt.",
    notApproved: "Die Rechnung ist noch nicht freigegeben.",
    noAccount: "Bankkonto fehlt.",
    invalidAccount: "Die IBAN ist ungültig.",
    ownAccount: "Hier steht dein eigenes Bankkonto.",
    sharedAccount: "Gleiches Bankkonto wie {{names}}.",
    newAccount: "Der Lieferant hat jetzt ein anderes Bankkonto.",
    unsavedAccount: "Dieses Bankkonto ist beim Lieferanten nicht gespeichert.",
    unreviewedAccount:
      "Das Bankkonto hat sich geändert. Das hat noch niemand geprüft.",
    discountOver:
      "Das Skonto von {{discount}} galt nur bis {{until}}. Aktualisiere den Lauf, dann zahlt er den vollen Betrag.",
    tooMuch: "Zahlt {{tooMuch}} zu viel. Noch offen: {{open}}.",
    bankClosed:
      "Am {{day}} arbeiten die Banken nicht. Das Geld geht erst am {{payBy}} raus.",
    late: "Fällig am {{due}}, der Lauf zahlt aber erst am {{day}}.",
    overdue: "War am {{due}} fällig. Das Geld geht frühestens am {{day}} raus.",
    discountMissed:
      "Das Skonto von {{discount}} gilt bis {{until}}. Dieser Zahltag ist dafür zu spät.",
    discountLost:
      "Das Skonto von {{discount}} galt bis {{until}}. Jetzt kostet die Rechnung den vollen Betrag.",
    discountUnused:
      "Zahlt den vollen Betrag, obwohl dir bis {{until}} noch {{discount}} Skonto zustehen.",
    partOnly: "Zahlt {{amount}} von {{open}}. Der Rest bleibt offen.",
    duplicate:
      "Sieht aus wie Rechnung {{otherBill}}. Vergleiche beide, damit du nicht doppelt zahlst.",
    sharedConfirmed:
      "Gleiches Bankkonto wie {{names}}. {{confirmedBy}} hat das am {{confirmedOn}} bestätigt.",
    sharedConfirmedUnknown:
      "Gleiches Bankkonto wie {{names}}. Das wurde bestätigt, aber nicht notiert, von wem.",
    warnings: "Bitte ansehen",
    lookAt: "Bitte ansehen: {{count}}",
    lookAtNote:
      "Speichern kannst du den Lauf trotzdem. Noch ist nichts gespeichert.",
    leftOut:
      "Fällige Rechnungen, die nicht im Lauf sind: {{count}}. Was ihnen fehlt, steht oben.",
    accepted: "Bestätigt von {{name}} am {{day}}.",
    acceptedNow: "Mit deinem Namen notiert.",
    solve: {
      accept: "Stimmt so",
      day: "Tag ändern",
      payOn: "Am {{day}} zahlen",
      edit: "Zahlung ändern",
      otherBill: "Andere Rechnung öffnen",
      addAccount: "Bankkonto eintragen",
      account: "Bankkonto prüfen",
      audit: "Änderung prüfen",
      bill: "Rechnung öffnen",
      run: "Lauf öffnen",
      schedule: "Zahlung ändern",
      update: "Lauf aktualisieren",
    },
  },
};
