import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "E-Rechnungsdatei",
  EMAIL_ATTACHMENT: "E-Mail-Anhang",
  PDF_UPLOAD: "PDF-Upload",
  PHOTO_UPLOAD: "Foto-Upload",
  MANUAL_INTAKE: "Von Hand erfasst",

  PENDING_REVIEW: "Zu prüfen",
  NEEDS_CLARIFICATION: "Rückfrage offen",
  APPROVED_TO_DRAFT: "Rechnung angelegt",
  REJECTED: "Abgelehnt",

  INVOICE: "Rechnung",
  CREDIT_NOTE: "Gutschrift",
  RECEIPT: "Beleg",

  approve_to_draft: "Rechnungsentwurf anlegen",
  reject: "Ablehnen",
  save_corrections: "Änderungen speichern",

  tags: {
    finance: "Finanzen",
    suppliers: "Lieferanten",
    review: "Belegprüfung",
    ubl: "UBL-E-Rechnung",
  },

  provenance: {
    ubl_xml: "Aus der E-Rechnung",
    vendor_directory_match: "Aus Ihren Kontakten",
    manual_correction: "Von Hand korrigiert",
    extracted_unverified: "Automatisch gelesen",
    missing: "Fehlt",
  },

  reasons: {
    missing_supplier_name: "Lieferantenname fehlt",
    missing_document_number: "Belegnummer fehlt",
    missing_issue_date: "Ausstellungsdatum fehlt",
    missing_total_amount: "Gesamtbetrag fehlt",
    missing_currency: "Währung fehlt",
    missing_lines: "Positionen fehlen",
    line_sum_mismatch: "Die Positionen ergeben nicht den Nettobetrag",
    tax_total_mismatch: "Netto plus USt. ergibt nicht den Gesamtbetrag",
    payable_total_mismatch: "Der Zahlbetrag ist nicht der Gesamtbetrag",
    tax_subtotal_mismatch: "Die USt.-Beträge gehen nicht auf",
    line_price_mismatch: "Menge × Preis passt nicht zur Position",
    buyer_vat_mismatch: "Die USt-IdNr. auf dem Beleg ist nicht Ihre",
    unresolved_supplier: "Der Lieferant steht noch nicht in Ihren Kontakten",
    possible_duplicate: "Vielleicht schon als Rechnung erfasst",
    low_extraction_confidence: "Einige Felder waren schlecht lesbar",
    invalid_date: "Ungültiges Belegdatum",
    invalid_amount: "Ungültiger Betrag",
  },

  fields: {
    companyId: "Unternehmen",
    status: "Status",
    sourceChannel: "Eingegangen über",
    documentType: "Dokumenttyp",
    sourceFilename: "Dateiname",
    sourceMimeType: "MIME-Typ",
    ublXml: "Inhalt der XML-Datei",
    ublXmlPlaceholder: "XML hier einfügen",
    supplierName: "Lieferantenname",
    supplierVatNumber: "Lieferanten-USt-IdNr.",
    supplierRegistrationNumber: "Registernummer des Lieferanten",
    supplierIban: "Lieferanten-IBAN",
    matchedVendorId: "Zugeordneter Lieferant",
    documentNumber: "Belegnummer",
    issueDate: "Ausstellungsdatum",
    dueDate: "Fälligkeitsdatum",
    currency: "Währung",
    subtotal: "Nettobetrag",
    taxAmount: "USt.",
    totalAmount: "Gesamtbetrag",
    extractedLines: "Positionen",
    rawConfidenceHints: "Wie sicher jedes Feld ist",
    forceDuplicate: "Trotzdem hinzufügen, wenn der Beleg schon da ist",
    reviewId: "Beleg",
    action: "Entscheidung",
    expectedRevision: "Version",
    correctionReason: "Grund der Änderung",
    resolutionNote: "Notiz",
    search: "Suche",
    limit: "Limit",
    problems: "Zu prüfen",
    datePlaceholder: "2026-12-31",
    lineDescription: "Artikel",
    quantity: "Menge",
    unitPrice: "Einzelpreis",
  },

  list: {
    page: "Seite",
    title: "Lieferantenbelege zur Prüfung",
    titleShort: "Zu prüfen",
    anyStatus: "Jeder Status",
    anyChannel: "Jede Quelle",
    searchPlaceholder: "Lieferant, Nummer, Datei oder Betrag",
    description:
      "Rechnungen und Quittungen von Lieferanten, die kurz geprüft werden, bevor daraus eine Eingangsrechnung wird.",
    emptyTitle: "Nichts zu prüfen",
    emptyDescription:
      "Neue Lieferantenbelege landen hier. Kurz prüfen, dann mit einem Klick als Rechnung anlegen.",
    success: {
      title: "Prüfeingang geladen",
      description: "Lieferantenbelege zur Prüfung wurden geladen.",
    },
  },

  intake: {
    title: "E-Rechnung hinzufügen",
    titleShort: "E-Rechnung hinzufügen",
    description:
      "Wählen Sie die XML-Datei Ihres Lieferanten (UBL, zum Beispiel Peppol oder XRechnung). Sie prüfen sie, bevor daraus eine Rechnung wird.",
    chooseFile: "XML-Datei auswählen",
    replaceFile: "Andere Datei auswählen",
    fileHint: "Oder hierher ziehen.",
    more: "Keine Datei? Angaben eintippen",
    submit: "Beleg einlesen",
    submitting: "Beleg wird eingelesen...",
    back: "Zurück zur Liste",
    openReview: "Jetzt prüfen",
    reusedNotice: "Diese Datei haben Sie schon hinzugefügt. Hier ist sie.",
    success: {
      title: "Beleg hinzugefügt",
      description: "Prüfen Sie ihn jetzt oder später unter „Zu prüfen“.",
    },
  },

  resolve: {
    documentTitle: "Lieferantenbeleg",
    documentTitleShort: "Beleg",
    documentDescription:
      "Rechnung oder Quittung eines Lieferanten, so wie wir sie gelesen haben.",
    title: "Beleg prüfen",
    titleShort: "Prüfen",
    description:
      "Korrigieren Sie, was nicht stimmt, und machen Sie einen Rechnungsentwurf daraus.",
    back: "Zurück zur Liste",
    problems: "Bitte prüfen",
    duplicate: "Dieser Beleg ist vielleicht schon als Rechnung erfasst.",
    openDuplicate: "Die andere Rechnung öffnen",
    creditNoteTitle:
      "Das ist eine Gutschrift und keine Rechnung, die Sie zahlen.",
    creditNoteHint:
      "Erfassen Sie sie als Lieferantengutschrift und lehnen Sie den Beleg danach hier mit einer kurzen Notiz ab.",
    recordCreditNote: "Gutschrift erfassen",
    linesSection: "Positionen",
    noLines:
      "Es wurden keine Positionen gelesen. Die Rechnung bekommt eine Position mit dem Gesamtbetrag.",
    more: "Mehr zum Lieferanten",
    noteHint: "Nötig, wenn Sie ablehnen.",
    approveButton: "Rechnungsentwurf anlegen",
    saveCorrectionsButton: "Änderungen speichern",
    rejectButton: "Ablehnen",
    openCreatedBill: "Rechnung öffnen",
    draftCreatedBanner:
      "Der Rechnungsentwurf ist fertig. Gebucht wird erst, wenn Sie ihn freigeben.",
    rejectedBanner: "Abgelehnt. Es wurde keine Rechnung angelegt.",
    correctionsSavedBanner: "Änderungen gespeichert.",
    fieldConfidenceSection: "So wurde der Beleg gelesen",
    confidenceLabel: "{{percent}} % sicher",
    originalPayloadSection: "Originaldatei",
    correctionsSection: "Änderungen",
    success: {
      title: "Erledigt",
      description: "Der Beleg ist auf dem neuesten Stand.",
    },
  },

  errors: {
    validation: {
      title: "Validierung fehlgeschlagen",
      description:
        "Prüfen Sie die übermittelten Belegfelder und versuchen Sie es erneut.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Bitte melden Sie sich an, um fortzufahren.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Sie dürfen die Belege dieses Unternehmens nicht sehen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Diesen Beleg gibt es nicht mehr.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Der Beleg konnte nicht verarbeitet werden. Bitte versuchen Sie es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es gibt ungespeicherte Prüfänderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Jemand hat diesen Beleg inzwischen geändert. Öffnen Sie ihn bitte neu.",
    },
    invalidXml: "Diese Datei ist keine lesbare UBL-E-Rechnung: {{detail}}",
    missingPayload: "Wählen Sie eine Datei oder tippen Sie die Angaben ein.",
    missingResolutionNote: "Schreiben Sie kurz, warum Sie ablehnen.",
    missingApprovalFields:
      "Für eine Rechnung fehlen noch Angaben: Lieferant, Ausstellungsdatum, Währung und ein Gesamtbetrag über null.",
    invalidCurrency: "Die Währung {{currency}} wird nicht unterstützt.",
    revisionMismatch:
      "Jemand hat diesen Beleg inzwischen geändert. Öffnen Sie ihn bitte neu.",
    alreadyResolved: "Dieser Beleg ist schon erledigt.",
  },
};
