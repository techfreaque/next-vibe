import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "File di fattura elettronica",
  EMAIL_ATTACHMENT: "Allegato email",
  PDF_UPLOAD: "Caricamento PDF",
  PHOTO_UPLOAD: "Caricamento foto",
  MANUAL_INTAKE: "Inserito a mano",

  PENDING_REVIEW: "Da controllare",
  NEEDS_CLARIFICATION: "Da chiarire",
  APPROVED_TO_DRAFT: "Fattura creata",
  REJECTED: "Rifiutato",

  INVOICE: "Fattura",
  CREDIT_NOTE: "Nota di credito",
  RECEIPT: "Ricevuta",

  approve_to_draft: "Crea bozza della fattura fornitore",
  reject: "Rifiuta",
  save_corrections: "Salva modifiche",

  tags: {
    finance: "Finanza",
    suppliers: "Fornitori",
    review: "Revisione documenti",
    ubl: "Fattura UBL",
  },

  provenance: {
    ubl_xml: "Dalla fattura elettronica",
    vendor_directory_match: "Dai tuoi contatti",
    manual_correction: "Corretto a mano",
    extracted_unverified: "Letto automaticamente",
    missing: "Manca",
  },

  reasons: {
    missing_supplier_name: "Nome fornitore mancante",
    missing_document_number: "Numero documento mancante",
    missing_issue_date: "Data di emissione mancante",
    missing_total_amount: "Importo totale mancante",
    missing_currency: "Valuta mancante",
    missing_lines: "Righe mancanti",
    line_sum_mismatch: "Le righe non danno l'importo netto",
    tax_total_mismatch: "Netto più IVA non dà il totale",
    payable_total_mismatch: "L'importo da pagare non è il totale",
    tax_subtotal_mismatch: "Gli importi IVA non tornano",
    line_price_mismatch: "Quantità × prezzo non corrisponde alla riga",
    buyer_vat_mismatch: "La partita IVA sul documento non è la tua",
    unresolved_supplier: "Il fornitore non è ancora tra i tuoi contatti",
    possible_duplicate: "Forse è già tra le tue fatture",
    low_extraction_confidence: "Alcuni campi erano poco leggibili",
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
    ublXml: "Contenuto del file XML",
    ublXmlPlaceholder: "Incolla qui l'XML",
    supplierName: "Nome fornitore",
    supplierVatNumber: "Partita IVA fornitore",
    supplierRegistrationNumber: "Codice registrazione fornitore",
    supplierIban: "IBAN fornitore",
    matchedVendorId: "Fornitore associato",
    documentNumber: "Numero documento",
    issueDate: "Data di emissione",
    dueDate: "Data di scadenza",
    currency: "Valuta",
    subtotal: "Importo netto",
    taxAmount: "IVA",
    totalAmount: "Totale",
    extractedLines: "Righe",
    rawConfidenceHints: "Affidabilità di ogni campo",
    forceDuplicate: "Aggiungilo anche se c'è già",
    reviewId: "Documento",
    action: "Decisione",
    expectedRevision: "Versione",
    correctionReason: "Motivo della modifica",
    resolutionNote: "Nota",
    search: "Cerca",
    limit: "Limite",
    problems: "Da controllare",
    datePlaceholder: "2026-12-31",
    lineDescription: "Articolo",
    quantity: "Quantità",
    unitPrice: "Prezzo unitario",
  },

  list: {
    page: "Pagina",
    title: "Documenti dei fornitori da controllare",
    titleShort: "Da controllare",
    anyStatus: "Qualsiasi stato",
    anyChannel: "Qualsiasi origine",
    searchPlaceholder: "Fornitore, numero, file o importo",
    description:
      "Controlla fatture e ricevute dei fornitori prima di registrarle tra gli acquisti.",
    emptyTitle: "Niente da controllare",
    emptyDescription:
      "Qui arrivano i nuovi documenti dei fornitori. Dopo averli controllati, crea la fattura fornitore con un clic.",
    success: {
      title: "Documenti caricati",
      description: "Ora puoi controllare i documenti dei fornitori.",
    },
  },

  intake: {
    fromMail: "Dall'allegato dell'e-mail",
    title: "Aggiungi una fattura elettronica",
    titleShort: "Aggiungi e-fattura",
    description:
      "Scegli la fattura elettronica inviata dal fornitore. La controlli prima che diventi una fattura da pagare.",
    chooseFile: "Scegli la fattura elettronica",
    replaceFile: "Scegli un altro file",
    fileHint:
      "XML (XRechnung, Peppol) o PDF ZUGFeRD. Puoi anche trascinarlo qui.",
    more: "Nessun file? Scrivi i dati",
    submit: "Leggi documento",
    submitting: "Lettura del documento...",
    back: "Torna all'elenco",
    openReview: "Controlla ora",
    reusedNotice: "Hai già aggiunto questo file. Eccolo.",
    success: {
      title: "Documento aggiunto",
      description: "Controllalo ora o più tardi in «Da controllare».",
    },
  },

  resolve: {
    documentTitle: "Documento fornitore",
    documentTitleShort: "Documento",
    documentDescription:
      "Una fattura o una ricevuta di un fornitore, come l'abbiamo letta.",
    title: "Controlla documento",
    titleShort: "Controlla",
    description: "Correggi ciò che non va e crea la bozza di fattura.",
    back: "Torna all'elenco",
    problems: "Da controllare",
    duplicate: "Forse hai già questa fattura.",
    openDuplicate: "Apri l'altra fattura",
    creditNoteTitle: "È una nota di credito, non una fattura da pagare.",
    creditNoteHint:
      "Registrala come nota di credito, poi rifiutala qui con una breve nota.",
    recordCreditNote: "Registra nota di credito",
    linesSection: "Righe",
    noLines: "Nessuna riga letta. La fattura avrà una sola riga con il totale.",
    more: "Altro sul fornitore",
    noteHint: "Serve se rifiuti.",
    approveButton: "Crea bozza della fattura fornitore",
    saveCorrectionsButton: "Salva modifiche",
    rejectButton: "Rifiuta",
    openCreatedBill: "Apri fattura fornitore",
    draftCreatedBanner:
      "La bozza è pronta. Non si registra nulla finché non la approvi.",
    rejectedBanner: "Rifiutato. Nessuna fattura creata.",
    correctionsSavedBanner: "Modifiche salvate.",
    fieldConfidenceSection: "Come è stato letto",
    confidenceLabel: "Affidabilità della lettura: {{percent}}%",
    originalPayloadSection: "File originale",
    correctionsSection: "Modifiche",
    success: {
      title: "Fatto",
      description: "Il documento è aggiornato.",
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
      description: "Non puoi vedere i documenti di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questo documento non esiste più.",
    },
    server: {
      title: "Errore del server",
      description: "Non è stato possibile elaborare il documento. Riprova.",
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
        "Nel frattempo qualcuno ha modificato il documento. Riaprilo.",
    },
    invalidXml:
      "Questo file non è una fattura elettronica leggibile. Chiedi al fornitore di inviarla di nuovo. ({{detail}})",
    unreadableFile:
      "Impossibile leggere il file. Scegli un XML o un PDF fino a 2 MB.",
    noInvoiceData:
      "Questo file non contiene dati di fattura elettronica, solo un'immagine o testo. Chiedi al fornitore una XRechnung o ZUGFeRD, oppure aggiungilo tra le fatture dei fornitori.",
    missingPayload: "Scegli un file o scrivi i dati.",
    missingResolutionNote: "Scrivi in breve perché lo rifiuti.",
    missingApprovalFields:
      "Per creare la fattura servono fornitore, data di emissione, valuta e un totale maggiore di zero.",
    invalidCurrency: "La valuta {{currency}} non è supportata.",
    revisionMismatch:
      "Nel frattempo qualcuno ha modificato il documento. Riaprilo.",
    alreadyResolved: "Questo documento è già chiuso.",
  },
};
