import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "File di fattura elettronica",
  EMAIL_ATTACHMENT: "Allegato email",
  PDF_UPLOAD: "Caricamento PDF",
  PHOTO_UPLOAD: "Caricamento foto",
  MANUAL_INTAKE: "Inserito a mano",

  PENDING_REVIEW: "Da controllare",
  NEEDS_CLARIFICATION: "Domanda aperta",
  APPROVED_TO_DRAFT: "Fattura creata",
  REJECTED: "Rifiutato",

  INVOICE: "Fattura",
  CREDIT_NOTE: "Nota di credito",
  RECEIPT: "Ricevuta",

  approve_to_draft: "Approva in fattura bozza",
  reject: "Rifiuta documento",
  save_corrections: "Salva correzioni",

  tags: {
    finance: "Finanza",
    suppliers: "Fornitori",
    review: "Revisione documenti",
    ubl: "Fattura UBL",
  },

  provenance: {
    ubl_xml: "UBL XML",
    vendor_directory_match: "Anagrafica fornitori",
    manual_correction: "Correzione manuale",
    extracted_unverified: "Estrazione non verificata",
    missing: "Mancante",
  },

  reasons: {
    missing_supplier_name: "Nome fornitore mancante",
    missing_document_number: "Numero documento mancante",
    missing_issue_date: "Data di emissione mancante",
    missing_total_amount: "Importo totale mancante",
    missing_currency: "Valuta mancante",
    missing_lines: "Righe mancanti",
    line_sum_mismatch: "La somma delle righe non corrisponde al subtotale",
    tax_total_mismatch: "Subtotale + IVA non corrisponde al totale",
    payable_total_mismatch: "Importo da pagare non corrispondente",
    tax_subtotal_mismatch: "Subtotali IVA non corrispondenti",
    line_price_mismatch: "Quantità × prezzo unitario non corrispondente",
    buyer_vat_mismatch: "Partita IVA acquirente non corrisponde all'azienda",
    unresolved_supplier: "Fornitore non trovato in anagrafica",
    possible_duplicate: "Possibile fattura duplicata rilevata",
    low_extraction_confidence: "Bassa affidabilità di estrazione",
    invalid_date: "Data documento non valida",
    invalid_amount: "Importo monetario non valido",
  },

  fields: {
    companyId: "Azienda",
    status: "Stato",
    sourceChannel: "Ricevuto tramite",
    documentType: "Tipo di documento",
    sourceFilename: "Nome file",
    sourceMimeType: "Tipo MIME",
    ublXml: "Contenuto XML UBL 2.1",
    ublXmlPlaceholder:
      "Incolla XML UBL 2.1 Invoice o CreditNote o carica un file .xml...",
    supplierName: "Nome fornitore",
    supplierVatNumber: "Partita IVA fornitore",
    supplierRegistrationNumber: "Codice registrazione fornitore",
    supplierIban: "IBAN fornitore",
    matchedVendorId: "Fornitore associato",
    documentNumber: "Numero documento",
    issueDate: "Data di emissione",
    dueDate: "Data di scadenza",
    currency: "Valuta",
    subtotal: "Subtotale (netto)",
    taxAmount: "Importo IVA",
    totalAmount: "Importo totale (lordo)",
    extractedLines: "Righe (JSON)",
    rawConfidenceHints: "Indizi di affidabilità (JSON)",
    forceDuplicate: "Consenti duplicato",
    reviewId: "Elemento di revisione",
    action: "Azione di revisione",
    expectedRevision: "Revisione attesa",
    correctionReason: "Motivo della correzione",
    resolutionNote: "Nota di risoluzione",
    search: "Cerca",
    limit: "Limite",
  },

  list: {
    page: "Pagina",
    title: "Documenti dei fornitori da controllare",
    titleShort: "Da controllare",
    anyStatus: "Qualsiasi stato",
    anyChannel: "Qualsiasi origine",
    searchPlaceholder: "Fornitore, numero, file o importo",
    description:
      "Fatture e scontrini dei fornitori da guardare un attimo prima che diventino una fattura passiva.",
    intakeAction: "Aggiungi documento",
    reviewAction: "Controlla",
    openBill: "Apri fattura bozza",
    refresh: "Applica filtri",
    selectCompany: "Scegli un'azienda per vedere i documenti da controllare.",
    emptyTitle: "Niente da controllare",
    emptyDescription:
      "Qui arrivano i nuovi documenti dei fornitori. Controllali e trasformali in fattura con un clic.",
    loading: "Caricamento posta di revisione...",
    confidenceLabel: "Affidabilità: {{percent}}%",
    duplicateAlert: "Possibile duplicato di {{count}} fattura/e esistente/i",
    revisionLabel: "Rev {{revision}}",
    sha256Label: "SHA-256: {{digest}}",
    stats: {
      pending: "Da controllare",
      clarification: "Domanda aperta",
      approved: "Fattura creata",
      rejected: "Rifiutati",
    },
    success: {
      title: "Posta di revisione caricata",
      description: "Elementi di revisione caricati.",
    },
  },

  intake: {
    title: "Aggiungi un documento del fornitore",
    titleShort: "Aggiungi documento",
    description:
      "Inserisci una fattura UBL 2.1 XML o un documento estratto incerto nella posta di revisione contabile.",
    uploadXml: "Carica file UBL .xml",
    uploadReady: "Caricato {{filename}} ({{bytes}} byte)",
    submit: "Metti in coda per revisione",
    submitting: "Analisi del documento...",
    back: "Torna alla posta",
    openReview: "Apri elemento",
    reusedNotice:
      "Documento identico (stesso SHA-256) già in coda. Restituito l'elemento esistente.",
    success: {
      title: "Documento messo in coda",
      description:
        "Documento analizzato, valutato e aggiunto alla posta di revisione.",
    },
  },

  resolve: {
    title: "Rivedi e risolvi documento fornitore",
    titleShort: "Risolvi revisione",
    description:
      "Esamina affidabilità, provenienza, avvisi e XML originale prima di salvare correzioni, rifiutare o approvare in bozza.",
    back: "Torna alla posta",
    fieldConfidenceSection: "Affidabilità e provenienza per campo",
    uncertaintySection: "Avvisi di incertezza",
    duplicateSection: "Possibili duplicati",
    originalPayloadSection: "Documento originale",
    linesSection: "Righe estratte",
    correctionsSection: "Registro correzioni",
    editFieldsSection: "Verifica o correggi campi",
    approveButton: "Approva in fattura bozza",
    saveCorrectionsButton: "Salva correzioni",
    rejectButton: "Rifiuta documento",
    openCreatedBill: "Apri fattura bozza",
    noLines: "Nessuna riga estratta.",
    noCorrections: "Nessuna correzione registrata.",
    alreadyResolved: "Questo elemento è già stato risolto ({{status}}).",
    draftCreatedBanner:
      "Fattura bozza AP creata (mai registrata automaticamente in contabilità).",
    rejectedBanner:
      "Documento rifiutato. Nessuna fattura o scrittura contabile creata.",
    correctionsSavedBanner: "Correzioni salvate (revisione {{revision}}).",
    success: {
      title: "Revisione aggiornata",
      description: "La decisione di revisione è stata registrata.",
    },
  },

  errors: {
    validation: {
      title: "Validazione fallita",
      description: "Controlla i campi inviati e riprova.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile raggiungere il server.",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per continuare.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non hai i permessi per accedere alla posta di revisione di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "L'elemento di revisione richiesto non è stato trovato.",
    },
    server: {
      title: "Errore del server",
      description:
        "Si è verificato un errore imprevisto durante l'elaborazione.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche di revisione non salvate.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "L'elemento è stato modificato contemporaneamente o è già risolto.",
    },
    invalidXml: "XML UBL non valido o non sicuro: {{detail}}",
    missingPayload: "Fornisci un XML UBL o i campi strutturati del documento.",
    missingResolutionNote:
      "È richiesta una nota di risoluzione per rifiutare un documento.",
    missingApprovalFields:
      "Nome fornitore, data emissione, valuta e almeno una riga valida o totale positivo sono obbligatori per approvare in bozza.",
    invalidCurrency: "Codice valuta non supportato: {{currency}}",
    revisionMismatch:
      "L'elemento è stato aggiornato (revisione attesa {{expected}}, attuale {{current}}). Ricarica e riprova.",
    alreadyResolved:
      "Questo elemento di revisione è già finalizzato e non può essere modificato.",
  },
};
