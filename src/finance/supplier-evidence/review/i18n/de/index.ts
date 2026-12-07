import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "UBL-XML-E-Rechnung",
  EMAIL_ATTACHMENT: "E-Mail-Anhang",
  PDF_UPLOAD: "PDF-Upload",
  PHOTO_UPLOAD: "Foto-Upload",
  MANUAL_INTAKE: "Manuelle Erfassung",

  PENDING_REVIEW: "Prüfung ausstehend",
  NEEDS_CLARIFICATION: "Klärung erforderlich",
  APPROVED_TO_DRAFT: "Als Entwurf freigegeben",
  REJECTED: "Abgelehnt",

  INVOICE: "Rechnung",
  CREDIT_NOTE: "Gutschrift",
  RECEIPT: "Beleg",

  approve_to_draft: "Als Rechnungsentwurf freigeben",
  reject: "Dokument ablehnen",
  save_corrections: "Korrekturen speichern",

  tags: {
    finance: "Finanzen",
    suppliers: "Lieferanten",
    review: "Belegprüfung",
    ubl: "UBL-E-Rechnung",
  },

  provenance: {
    ubl_xml: "UBL-XML",
    vendor_directory_match: "Lieferantenstamm",
    manual_correction: "Manuelle Korrektur",
    extracted_unverified: "Ungeprüfte Extraktion",
    missing: "Fehlt",
  },

  reasons: {
    missing_supplier_name: "Lieferantenname fehlt",
    missing_document_number: "Belegnummer fehlt",
    missing_issue_date: "Ausstellungsdatum fehlt",
    missing_total_amount: "Gesamtbetrag fehlt",
    missing_currency: "Währung fehlt",
    missing_lines: "Positionen fehlen",
    line_sum_mismatch: "Summe der Positionen weicht vom Nettobetrag ab",
    tax_total_mismatch: "Netto + Steuer weicht vom Gesamtbetrag ab",
    payable_total_mismatch: "Zahlbetrag weicht ab",
    tax_subtotal_mismatch: "Steuer-Zwischensummen weichen ab",
    line_price_mismatch: "Menge × Einzelpreis weicht ab",
    buyer_vat_mismatch:
      "Käufer-USt-IdNr. stimmt nicht mit dem Unternehmen überein",
    unresolved_supplier: "Lieferant nicht im Lieferantenstamm gefunden",
    possible_duplicate: "Mögliches Duplikat erkannt",
    low_extraction_confidence: "Niedrige Extraktionssicherheit",
    invalid_date: "Ungültiges Belegdatum",
    invalid_amount: "Ungültiger Betrag",
  },

  fields: {
    companyId: "Unternehmen",
    status: "Status",
    sourceChannel: "Eingangskanal",
    documentType: "Dokumenttyp",
    sourceFilename: "Dateiname",
    sourceMimeType: "MIME-Typ",
    ublXml: "UBL-2.1-XML-Nutzdaten",
    ublXmlPlaceholder:
      "UBL-2.1-Invoice- oder CreditNote-XML einfügen oder .xml-Datei hochladen...",
    supplierName: "Lieferantenname",
    supplierVatNumber: "Lieferanten-USt-IdNr.",
    supplierRegistrationNumber: "Registernummer des Lieferanten",
    supplierIban: "Lieferanten-IBAN",
    matchedVendorId: "Zugeordneter Lieferant",
    documentNumber: "Belegnummer",
    issueDate: "Ausstellungsdatum",
    dueDate: "Fälligkeitsdatum",
    currency: "Währung",
    subtotal: "Zwischensumme (Netto)",
    taxAmount: "Steuerbetrag",
    totalAmount: "Gesamtbetrag (Brutto)",
    extractedLines: "Positionen (JSON)",
    rawConfidenceHints: "Extraktions-Konfidenzhinweise (JSON)",
    forceDuplicate: "Duplikat-Eingang zulassen",
    reviewId: "Prüfeintrag",
    action: "Prüfaktion",
    expectedRevision: "Erwartete Revision",
    correctionReason: "Korrekturgrund",
    resolutionNote: "Abschlussnotiz",
    search: "Suche",
    limit: "Limit",
  },

  list: {
    title: "Prüfeingang für Lieferantenbelege",
    titleShort: "Belegprüfung",
    description:
      "Prüfen Sie unsichere Lieferantenbelege, Feld-Konfidenzen und Duplikatwarnungen und überführen Sie freigegebene Belege in Kreditorenentwürfe.",
    intakeAction: "Beleg erfassen",
    reviewAction: "Prüfen & entscheiden",
    openBill: "Entwurfsrechnung öffnen",
    refresh: "Aktualisieren",
    selectCompany:
      "Wählen Sie ein Unternehmen aus, um den Prüfeingang anzuzeigen.",
    emptyTitle: "Keine Belege in Prüfung",
    emptyDescription:
      "Reichen Sie eine UBL-E-Rechnung oder einen unsicheren Beleg zur Prüfung ein.",
    loading: "Prüfeingang wird geladen...",
    confidenceLabel: "Konfidenz: {{percent}}%",
    duplicateAlert: "Mögliches Duplikat von {{count}} bestehenden Rechnung(en)",
    revisionLabel: "Rev {{revision}}",
    sha256Label: "SHA-256: {{digest}}",
    stats: {
      pending: "Ausstehend",
      clarification: "Klärung",
      approved: "Freigegeben",
      rejected: "Abgelehnt",
    },
    success: {
      title: "Prüfeingang geladen",
      description: "Lieferantenbelege zur Prüfung wurden geladen.",
    },
  },

  intake: {
    title: "Lieferantenbeleg einreichen",
    titleShort: "Beleg einreichen",
    description:
      "Übernehmen Sie eine eingehende UBL-2.1-XML-Rechnung oder einen unsicheren Beleg in den Buchhaltungs-Prüfeingang.",
    uploadXml: "UBL-.xml-Datei hochladen",
    uploadReady: "{{filename}} geladen ({{bytes}} Bytes)",
    submit: "Zur Prüfung einreihen",
    submitting: "Dokument wird analysiert...",
    back: "Zurück zum Eingang",
    openReview: "Prüfeintrag öffnen",
    reusedNotice:
      "Identisches Dokument (gleicher SHA-256) ist bereits eingereiht — vorhandener Eintrag wird zurückgegeben.",
    success: {
      title: "Dokument zur Prüfung eingereiht",
      description:
        "Das Dokument wurde analysiert, bewertet und dem Prüfeingang hinzugefügt.",
    },
  },

  resolve: {
    title: "Lieferantenbeleg prüfen & entscheiden",
    titleShort: "Beleg entscheiden",
    description:
      "Prüfen Sie Feld-Konfidenzen, Herkunft, Unsicherheitswarnungen und Original-XML, bevor Sie Korrekturen speichern, ablehnen oder als Entwurf freigeben.",
    back: "Zurück zum Eingang",
    fieldConfidenceSection: "Feld-Konfidenz & Herkunft",
    uncertaintySection: "Unsicherheitswarnungen",
    duplicateSection: "Duplikat-Kandidaten",
    originalPayloadSection: "Original-Nutzdaten",
    linesSection: "Extrahierte Positionen",
    correctionsSection: "Korrekturprotokoll",
    editFieldsSection: "Felder prüfen oder korrigieren",
    approveButton: "Als Entwurfsrechnung freigeben",
    saveCorrectionsButton: "Korrekturen speichern",
    rejectButton: "Dokument ablehnen",
    openCreatedBill: "Entwurfsrechnung öffnen",
    noLines: "Keine Positionen extrahiert.",
    noCorrections: "Noch keine Feldkorrekturen erfasst.",
    alreadyResolved:
      "Dieser Prüfeintrag ist bereits abgeschlossen ({{status}}).",
    draftCreatedBanner:
      "Kreditoren-Entwurfsrechnung erstellt (niemals automatisch im Hauptbuch gebucht).",
    rejectedBanner:
      "Dokument abgelehnt. Es wurden keine Rechnung und keine Buchung erstellt.",
    correctionsSavedBanner:
      "Feldkorrekturen gespeichert (Revision {{revision}}).",
    success: {
      title: "Prüfung aktualisiert",
      description: "Die Prüfentscheidung wurde gespeichert.",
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
      description:
        "Sie haben keine Berechtigung für den Belegprüfeingang dieses Unternehmens.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Der angeforderte Prüfeintrag wurde nicht gefunden.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Bei der Verarbeitung der Belegprüfung ist ein Fehler aufgetreten.",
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
        "Der Prüfeintrag wurde gleichzeitig geändert oder bereits abgeschlossen.",
    },
    invalidXml: "Ungültiges oder unsicheres UBL-XML: {{detail}}",
    missingPayload:
      "Geben Sie entweder ein UBL-XML oder strukturierte Belegfelder an.",
    missingResolutionNote:
      "Für die Ablehnung eines Dokuments ist eine Begründung erforderlich.",
    missingApprovalFields:
      "Lieferantenname, Ausstellungsdatum, Währung und mindestens eine gültige Position oder ein positiver Gesamtbetrag sind für die Entwurfsfreigabe erforderlich.",
    invalidCurrency: "Nicht unterstützter Währungscode: {{currency}}",
    revisionMismatch:
      "Der Prüfeintrag wurde aktualisiert (erwartete Revision {{expected}}, aktuelle Revision {{current}}). Bitte neu laden.",
    alreadyResolved:
      "Dieser Prüfeintrag ist bereits abgeschlossen und kann nicht mehr geändert werden.",
  },
};
