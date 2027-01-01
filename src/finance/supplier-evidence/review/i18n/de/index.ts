import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "E-Rechnungsdatei",
  EMAIL_ATTACHMENT: "E-Mail-Anhang",
  PDF_UPLOAD: "Hochgeladene PDF-Datei",
  PHOTO_UPLOAD: "Hochgeladenes Foto",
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
    vendor_directory_match: "Aus deinen Kontakten",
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
    buyer_vat_mismatch: "Die USt-IdNr. auf dem Beleg ist nicht deine",
    unresolved_supplier: "Der Lieferant steht noch nicht in deinen Kontakten",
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
    fromMail: "Aus dem Mail-Anhang",
    title: "E-Rechnung hinzufügen",
    titleShort: "E-Rechnung hinzufügen",
    description:
      "Wählen Sie die E-Rechnung Ihres Lieferanten. Sie prüfen sie, bevor sie als Eingangsrechnung angelegt wird.",
    chooseFile: "E-Rechnung wählen",
    replaceFile: "Andere Datei auswählen",
    fileHint: "XML (XRechnung, Peppol) oder ZUGFeRD-PDF. Oder hierher ziehen.",
    more: "Keine Datei? Angaben eintippen",
    submit: "Beleg einlesen",
    submitting: "Beleg wird eingelesen...",
    back: "Zurück zur Liste",
    openReview: "Jetzt prüfen",
    reusedNotice: "Diese Datei hast du schon hinzugefügt. Hier ist sie.",
    success: {
      title: "Beleg hinzugefügt",
      description: "Prüfe den Beleg jetzt oder später unter „Zu prüfen“.",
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
      "Korrigiere die Angaben und erstelle daraus einen Rechnungsentwurf.",
    back: "Zurück zur Liste",
    problems: "Offene Prüfpunkte",
    duplicate: "Dieser Beleg ist vielleicht schon als Rechnung erfasst.",
    openDuplicate: "Die andere Rechnung öffnen",
    creditNoteTitle:
      "Das ist eine Gutschrift. Du musst den Betrag nicht bezahlen.",
    creditNoteHint:
      "Erfasse den Beleg als Lieferantengutschrift. Lehne ihn danach hier ab und gib kurz den Grund an.",
    recordCreditNote: "Gutschrift erfassen",
    linesSection: "Positionen",
    noLines:
      "Es wurden keine Positionen gelesen. Die Rechnung bekommt eine Position mit dem Gesamtbetrag.",
    more: "Mehr zum Lieferanten",
    noteHint: "Gib einen Grund an, wenn du den Beleg ablehnst.",
    approveButton: "Rechnungsentwurf anlegen",
    saveCorrectionsButton: "Änderungen speichern",
    rejectButton: "Ablehnen",
    openCreatedBill: "Rechnung öffnen",
    draftCreatedBanner:
      "Der Rechnungsentwurf ist fertig. Gebucht wird erst, wenn du ihn freigibst.",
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
      description: "Prüfe die Belegangaben und versuch es erneut.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um fortzufahren.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Du kannst die Belege dieses Unternehmens nicht einsehen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Diesen Beleg gibt es nicht mehr.",
    },
    server: {
      title: "Serverfehler",
      description: "Der Beleg ließ sich nicht verarbeiten. Versuch es erneut.",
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
        "Jemand hat diesen Beleg inzwischen geändert. Öffne ihn erneut.",
    },
    invalidXml:
      "Diese Datei ist keine lesbare E-Rechnung. Bitten Sie den Lieferanten, sie erneut zu senden. ({{detail}})",
    unreadableFile:
      "Diese Datei lässt sich nicht lesen. Wählen Sie eine XML- oder PDF-Datei bis 2 MB.",
    noInvoiceData:
      "Diese Datei enthält keine E-Rechnungsdaten, nur Bild oder Text. Bitten Sie den Lieferanten um eine XRechnung oder ZUGFeRD-Rechnung, oder erfassen Sie sie bei den Lieferantenrechnungen.",
    missingPayload: "Wähle eine Datei oder trag die Angaben von Hand ein.",
    missingResolutionNote: "Gib kurz an, warum du den Beleg ablehnst.",
    missingApprovalFields:
      "Für eine Rechnung fehlen noch Angaben: Lieferant, Ausstellungsdatum, Währung und ein Gesamtbetrag über null.",
    invalidCurrency: "Die Währung {{currency}} wird nicht unterstützt.",
    revisionMismatch:
      "Jemand hat diesen Beleg inzwischen geändert. Öffne ihn erneut.",
    alreadyResolved: "Dieser Beleg ist schon erledigt.",
  },
};
