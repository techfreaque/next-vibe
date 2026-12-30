import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Documenti",
  tags: {
    documents: "Documenti",
    attachments: "Allegati",
  },
  enums: {
    recordType: {
      company: "File aziendale generico",
      privateCompany: "File aziendale privato",
      invoice: "Fattura",
      estimate: "Preventivo",
      bill: "Fattura fornitore",
      salesOrder: "Ordine di vendita",
      purchaseOrder: "Ordine di acquisto",
      journalEntry: "Registrazione contabile",
      product: "Prodotto",
      contact: "Contatto",
      bankStatementLine: "Riga dell'estratto conto",
      expenseReport: "Nota spese",
      vendorCredit: "Nota di credito fornitore",
    },
  },
  linkCustomer: {
    pick: "Scegli un cliente",
    search: "Cerca un cliente per nome",
    title: "Collega al cliente",
    description: "Scegli il cliente a cui appartiene questo file.",
    done: "{{filename}} è ora associato a {{customerName}}.",
    conflict: "Il file è già associato o il cliente ne ha già una copia.",
    customerMissing: "Scegli un cliente di questa azienda.",
  },
  filing: {
    copyAddress: "Copia indirizzo del file",
    duplicateNext:
      "Scegli un altro file oppure torna ai documenti e cerca il nome indicato.",
    fileFormat: "Formato del file",
    technicalDetails: "Dati tecnici",
    formatCode: "Codice del formato",
    checkValue: "Valore di verifica del file (SHA-256)",
    folder: "Cartella",
    folderHelp: "Scrivi il nome di una cartella esistente o nuova.",
    withoutFolder: "Senza cartella",
    inFolder: "Nella cartella «{{folder}}»",
    save: "Salva file",
    saved: "Il file «{{filename}}» è stato salvato.",
    back: "Torna ai documenti",
    linkRecord: "Collega a un cliente o a un’altra voce",
    extras: "Nota e parole chiave",
    share: "Copia il collegamento per un collega",
    copied: "Collegamento copiato",
    shareAccess:
      "I colleghi che hanno già accesso al file possono aprire questo indirizzo.",
    afterCopy:
      "Incollalo in un messaggio a un collega che ha già accesso al file.",
    copyError: "Riprova a copiare il collegamento.",
    keepExtension: "Mantieni l’estensione originale del file.",
    open: "Visualizza il file",
  },
  errors: {
    recordRequired: "Scegli a quale scheda allegare il file.",
    validation: {
      title: "Controlli i dati del file",
      description: "Alcuni campi mancano o hanno un formato errato.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Acceda per gestire i file dell'azienda.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il Suo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questo file o questo documento non esiste nell'azienda.",
    },
    conflict: {
      title: "Già allegato",
      description: "Questo file è già allegato al documento.",
    },
    server: {
      title: "Salvataggio non riuscito",
      description: "Errore del server. Riprovi tra poco.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Controlli la connessione e riprovi.",
    },
    unknown: {
      title: "Operazione non riuscita",
      description: "Si è verificato un errore imprevisto. Riprovi.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima carichi o scarti il file selezionato.",
    },
    tooLarge: "Il file supera i {{size}}.",
    badType:
      "Formati ammessi: PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT e ODS. Il contenuto deve corrispondere all'estensione del file.",
    invalidContent: "Impossibile leggere il contenuto del file.",
    duplicate: "Questo file è già allegato come {{filename}}.",
    evidence:
      "Questo file è conservato come documento giustificativo e non si può eliminare. Carichi invece una versione aggiornata.",
    recordClosed:
      "Questa nota spese è già registrata, pagata o annullata e non accetta nuovi file.",
    deleteRole:
      "Solo chi ha caricato il file, un titolare o un amministratore può eliminarlo.",
    includeDeleted: "Solo titolari e amministratori vedono i file eliminati.",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda a cui appartiene il file.",
    },
    recordType: {
      label: "Tipo di documento",
      description: "Il tipo di documento a cui è collegato il file.",
    },
    recordId: {
      label: "Documento",
      description:
        "ID della fattura, dell'ordine, della registrazione, del prodotto o del contatto.",
    },
    filename: {
      label: "Nome file",
      description: "Nome con estensione, ad es. ordine-firmato.pdf.",
    },
    mimeType: {
      label: "Tipo di file",
      description: "Tipo MIME del file, ad es. application/pdf.",
    },
    contentBase64: {
      label: "File",
      description: "Contenuto del file codificato in base64. Massimo 10 MB.",
    },
    note: {
      label: "Nota",
      description:
        "Facoltativa: di che file si tratta, ad es. firmato dal cliente.",
    },
    tags: {
      label: "Etichette",
      description: "Facoltative: etichette per ritrovare il file in seguito.",
    },
    tag: {
      label: "Etichetta",
      description: "Mostra solo i file con questa etichetta.",
    },
    search: {
      label: "Cerca",
      description:
        "Cerca un file per nome, nota oppure per nome o numero del record collegato.",
      placeholder: "Cerca file",
    },
    includeDeleted: {
      label: "Mostra eliminati",
      description: "Includi i file eliminati (titolari e amministratori).",
    },
    page: { label: "Pagina", description: "Numero di pagina." },
    pageSize: { label: "Per pagina", description: "File per pagina." },
    attachmentId: {
      label: "File",
      description: "ID del file allegato.",
    },
    reason: {
      label: "Motivo",
      description:
        "Perché il file viene rimosso. Resta nel registro delle modifiche.",
    },
  },
  response: {
    id: "ID file",
    filename: "Nome file",
    mimeType: "Tipo",
    length: "Dimensione",
    recordType: "Tipo di documento",
    recordId: "ID documento",
    recordLabel: "Documento",
    note: "Nota",
    tags: "Etichette",
    uploadedBy: "Caricato da",
    createdAt: "Caricato il",
    deletedAt: "Eliminato il",
    sha256: "SHA-256",
    total: "File",
    canWrite: "Può caricare",
    contentBase64: "Contenuto",
    bytesNote: "Download",
    isEvidence: "Documento giustificativo",
  },
  upload: {
    title: "Carica file",
    description: "Carica un file aziendale o allegalo a una scheda.",
    success: {
      title: "File allegato",
      description: "Il file è salvato sul documento.",
    },
    widget: {
      destination: "Allega a",
      privateFileHint:
        "Solo i titolari e gli amministratori dell’azienda possono aprire questo file.",
      chooseTypeHint:
        "Carica un file aziendale generico o scegli la scheda a cui appartiene.",
      pick: "Scegli file",
      reading: "Lettura del file...",
      submit: "Allega",
      attached: "{{filename}} allegato",
      another: "Allega un altro file",
      hint: "PDF, immagini, documenti d’ufficio, XML, TXT o CSV. Dimensione massima: {{size}}.",
    },
  },
  list: {
    title: "Documenti",
    titleShort: "Documenti",
    description: "Documenti aziendali e file allegati alle relative schede.",
    success: {
      title: "File caricati",
      description: "L'elenco dei file è aggiornato.",
    },
    widget: {
      upload: "Carica file",
      empty: "Ancora nessun file.",
      emptyHint:
        "Carica un file aziendale generico o scegli la scheda a cui appartiene.",
      emptyRecord: "Nessun file allegato a questo documento.",
      count: "{{count}} file",
      countOne: "1 file",
      presetRecent: "Caricati di recente",
      presetInvoices: "Fatture",
      presetBills: "Fatture fornitore",
      presetOrders: "Ordini di vendita",
      presetEntries: "Registrazioni contabili",
      download: "Scarica",
      openRecord: "Apri documento",
      delete: "Elimina",
      deleted: "Eliminato",
      evidence: "Giustificativo",
      by: "da {{name}}",
      noCompany: "Entri in un'azienda o ne crei una per archiviare file.",
      panelTitle: "File",
      attach: "Allega file",
      allTypes: "Tutti i tipi",
      back: "Indietro",
      retry: "Riprova",
      loading: "Caricamento file...",
      emptyFiltered: "Nessun file corrisponde a questi filtri.",
      clearFilters: "Azzera filtri",
      colFile: "File",
      colRecord: "Documento",
      colSize: "Dimensione",
      colUploaded: "Caricato il",
    },
  },
  download: {
    title: "Scarica file",
    description: "Ottieni un file allegato con il suo nome e tipo.",
    success: {
      title: "File pronto",
      description: "Il file è pronto per il download.",
    },
    agentNote:
      "Il contenuto del file non viene inviato ai chiamanti AI o MCP. Apra il documento nell'app web per scaricarlo o visualizzarlo.",
    widget: {
      download: "Scarica",
      noPreview:
        "Anteprima non disponibile per questo tipo di file. Lo scarichi per aprirlo.",
      webOnly: "Apra l'app web per scaricare questo file.",
      back: "Indietro",
      openPdf: "Apri PDF",
      details: "Dettagli del file",
      previewExcerpt:
        "L’anteprima mostra l’inizio. Scarica il file per leggere il resto.",
      previewAlt: "Anteprima di {{filename}}",
    },
  },
  delete: {
    title: "Elimina file",
    description:
      "Rimuove un file da un documento. I file delle registrazioni contabili definitive restano come documenti giustificativi.",
    success: {
      title: "File eliminato",
      description:
        "Il file non compare più sul documento e resta nel registro delle modifiche.",
    },
    widget: {
      confirm: "Elimina file",
      done: "{{filename}} eliminato",
      warning:
        "Il file sparisce dal documento. Titolari e amministratori lo vedono ancora tra i file eliminati.",
    },
  },
};
