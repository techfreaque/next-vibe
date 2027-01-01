import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Fattura elettronica",
  titleShort: "Fattura elettronica",
  description:
    "Esporta una fattura o una nota di credito emessa in formato Peppol BIS Billing 3.0 (UBL, EN 16931).",
  invoiceId: {
    label: "Fattura",
    description: "La fattura o nota di credito emessa da esportare",
  },
  buyerReference: {
    label: "Riferimento dell’acquirente",
    description:
      "Inserisci il riferimento fornito dall’acquirente. Per gli enti pubblici tedeschi usa il loro Leitweg-ID.",
  },
  response: {
    invoiceNumber: "Numero documento",
    isCreditNote: "Nota di credito",
    fileName: "Nome file",
    ready: "Pronta per l'invio",
    missingFields: "Dati mancanti",
    xml: "XML",
  },
  sandbox: {
    unavailable: "Il test Peppol è disponibile per le fatture aziendali.",
    recipientUnavailable: "Destinatario di prova non trovato.",
    rejected: "L’ambiente di prova ha respinto il documento.",
    failed: "Impossibile completare il test Peppol.",
    run: "Avvia test Peppol",
    description:
      "Si applicano gli stessi controlli dell’esportazione. La ricerca del destinatario e la consegna sono simulate in locale. Per una consegna valida serve un fornitore Peppol.",
    received: "Ricevuto nell’ambiente di prova",
    validationFailed: "Il documento non ha superato la convalida di prova",
    receipt: "Ricevuta di prova {{receiptId}}",
    recipient: "Destinatario di prova locale {{recipient}}",
    sha256: "SHA-256 dell’XML ricevuto {{sha256}}",
  },
  widget: {
    suggested: {
      xrechnung:
        "Questo cliente è un ente pubblico con Leitweg-ID: invia la XRechnung.",
      zugferd:
        "Cliente tedesco: invia la fattura in PDF. Dentro c'è la fattura elettronica (ZUGFeRD).",
      peppol:
        "Cliente estero o senza indirizzo tedesco: invia il file XML qui sotto.",
    },
    xrechnungMore: "XRechnung per gli enti pubblici tedeschi richiede anche",
    editCustomer: "Modifica cliente",
    editCompany: "Modifica azienda",
    groupInvoice: "Fattura",
    groupCustomer: "Cliente",
    groupCompany: "La tua azienda",
    frozenHint:
      "Una fattura emessa non si può più modificare. Completa i dati per le prossime fatture. Se il cliente ha bisogno di questa in formato elettronico, annullala ed emettila di nuovo.",
    missingFrozen: "Questa fattura è stata emessa senza questi dati",
    peppol: "Scarica XML Peppol",
    slovak: "Scarica XML eFaktúra",
    xrechnung: "XML XRechnung",
    sendHint:
      "Invia il file XML scaricato tramite il tuo fornitore di fatturazione elettronica.",
    back: "Indietro",
    submit: "Prepara fattura elettronica",
    invoice: "Fattura {{number}}",
    creditNote: "Nota di credito {{number}}",
    ready: "Pronta. Tutti i dati obbligatori EN 16931 sono presenti.",
    missing: "Completa questi dati prima di inviare il file:",
    download: "Scarica XML",
    copy: "Copia XML",
    copied: "XML copiato",
    copyFailed: "Impossibile copiare l'XML",
    preview: "Mostra XML",
    disclaimer: "Forniamo strumenti, non consulenza fiscale.",
  },
  fields: {
    bt10: "Riferimento dell’acquirente",
    bt35: "Via dell’emittente",
    bt37: "Città dell’emittente",
    bt38: "CAP dell’emittente",
    bt42: "Telefono dell’emittente",
    bt43: "E-mail dell’emittente",
    bt50: "Via dell’acquirente",
    bt52: "Città dell’acquirente",
    bt53: "CAP dell’acquirente",
    bt1: "Numero documento",
    bt2: "Data di emissione",
    bt5: "Valuta",
    bt9: "Data di scadenza",
    bt27: "Nome della tua azienda",
    bt31: "La tua partita IVA",
    bt34: "Il tuo indirizzo elettronico (partita IVA, codice fiscale o numero di registro)",
    bt40: "Paese della tua azienda",
    bt44: "Nome del cliente",
    bt48: "Partita IVA del cliente",
    bt49: "Indirizzo elettronico del cliente (partita IVA, codice fiscale o numero di registro)",
    bt55: "Indirizzo del cliente con paese",
    bt153: "Una descrizione su ogni riga",
    bg25: "Almeno una riga",
  },
  errors: {
    validation: {
      title: "Richiesta non valida",
      description: "Verifica il riferimento della fattura.",
    },
    network: {
      title: "Errore di rete",
      description: "Non è stato possibile caricare la fattura elettronica.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per esportare le fatture elettroniche.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non ha accesso a questo documento.",
    },
    notFound: {
      title: "Documento non trovato",
      description: "Questa fattura non esiste.",
    },
    server: {
      title: "Esportazione non riuscita",
      description:
        "Non è stato possibile creare la fattura elettronica. Riprova.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Qualcosa è andato storto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva prima le modifiche.",
    },
    conflict: {
      title: "Non ancora emessa",
      description:
        "Emetta la fattura prima di esportarla come fattura elettronica.",
    },
  },
  success: {
    title: "Fattura elettronica pronta",
    description: "Il file Peppol è pronto.",
  },
  tags: {
    payment: "pagamento",
    invoice: "fattura",
    eInvoice: "fattura elettronica",
  },
};
