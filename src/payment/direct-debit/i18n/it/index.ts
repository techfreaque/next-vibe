import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    scheme: {
      core: "CORE (consumatori e aziende)",
      b2b: "B2B (solo aziende)",
    },
    mandateStatus: {
      active: "Attivo",
      revoked: "Revocato",
      expired: "Scaduto",
    },
    sequence: {
      first: "Primo addebito",
      recurring: "Ricorrente",
    },
    itemStatus: {
      submitted: "In attesa dell’incasso",
      returned: "Insoluto",
    },
    mandateAction: {
      save: "Salva mandato",
      revoke: "Revoca mandato",
    },
    skip: {
      noMandate: "Nessun mandato attivo",
      mandateExpired: "Mandato scaduto: inutilizzato da 36 mesi",
      notEur: "Non in euro",
      preNotification:
        "Fattura troppo recente: il cliente va avvisato in tempo",
      alreadySubmitted: "Già in una distinta",
      nothingOpen: "Niente da incassare",
    },
  },
  tags: {
    directDebit: "addebito diretto",
    sepa: "SEPA",
  },
  overview: {
    title: "Addebito diretto",
    titleShort: "Addebito diretto",
    description:
      "Incassa le fatture aperte dei clienti che hanno firmato un mandato SEPA. Crea qui la distinta e caricala in banca. L'incasso viene registrato quando abbini la riga dell'estratto conto.",
    success: "Addebiti diretti caricati",
    addMandate: "Aggiungi mandato",
    notAvailableTitle: "Addebito diretto non disponibile",
    setupTitle: "Configurazione mancante",
    setupMessage:
      "La banca accetta una distinta solo con il tuo ID creditore e il tuo conto bancario.",
    rules:
      "Avvisa il cliente {{notice}} giorni prima. Anticipo richiesto dalla banca in giorni lavorativi: {{lead}}. Un mandato scade dopo {{months}} mesi senza utilizzo.",
    markReturned: "Segna come insoluto",
    enterCreditorId: "Inserisci l’ID creditore",
    enterIban: "Aggiungi il conto bancario",
    empty: "Ancora nessuna distinta",
    emptyHint:
      "Il cliente firma un mandato e tu lo inserisci qui. Poi una sola distinta incassa tutte le sue fatture scadute.",
    readyFor: "Da incassare il {{date}}",
    nothingReady: "Per ora niente",
    setupOthers:
      "Manca l’ID creditore o il conto bancario. Può inserirli un titolare o un amministratore dell’azienda.",
  },
  mandate: {
    title: "Mandato SEPA",
    titleShort: "Mandato",
    description:
      "L'autorizzazione firmata del cliente ad addebitare il suo conto. Conserva il modulo firmato: la banca può chiederlo.",
    success: "Mandato salvato",
    submit: "Salva mandato",
    revokeTitle: "Revoca mandato",
    revokeDescription:
      "Nessun altro addebito con questo mandato. Le fatture aperte restano aperte.",
    revokeSubmit: "Revoca",
    errors: {
      notFound: "Questo mandato non esiste.",
      pickMandate: "Scegli il mandato da revocare.",
      notActive: "Questo mandato non è più attivo.",
      pickCustomer: "Scegli il cliente che ha firmato il mandato.",
      customerNotFound: "Questo cliente non esiste nell'azienda.",
      badIban:
        "L'IBAN manca o è errato. Inseriscilo qui o nel contatto del cliente.",
      badBic: "Il BIC non è valido. Lascialo vuoto se non lo conosci.",
      signedInFuture: "La data di firma non può essere nel futuro.",
      referenceTaken:
        "Il riferimento mandato {{reference}} è già in uso. Ogni mandato ne vuole uno proprio.",
      alreadyActive:
        "Questo cliente ha già un mandato attivo per questo schema. Modificalo o revocalo.",
    },
    more: "Riferimento, intestatario e nota",
    loaded: "Mandato caricato",
    recordDescription:
      "Un mandato con coordinate bancarie, stato e tutto ciò che è stato addebitato.",
    change: "Modifica",
    changeTitle: "Modifica mandato",
    signAgain: "Aggiungi nuovo mandato",
    lapsedTitle: "Questo mandato è scaduto",
    lapsedHint:
      "Non viene usato da troppo tempo. Chiedi al cliente di firmarne uno nuovo.",
    revokedOn: "Revocato il {{date}}",
    nothingCollected: "Ancora nessun addebito",
    nothingCollectedHint:
      "Le fatture scadute del cliente entrano nella prossima distinta.",
  },
  settings: {
    title: "Identificativo creditore SEPA",
    titleShort: "ID creditore",
    description:
      "Il tuo identificativo creditore, rilasciato dalla banca o dall'autorità nazionale. Compare in ogni distinta.",
    success: "Salvato",
    submit: "Salva",
    ibanFrom:
      "Gli incassi arrivano su {{iban}}, dalle impostazioni di pagamento.",
    noIban:
      "L'azienda non ha ancora un IBAN. Aggiungilo nelle impostazioni di pagamento, poi crea le distinte.",
    errors: {
      badCreditorId:
        "Questo identificativo creditore non è valido. Inizia con il codice paese e due cifre di controllo, per esempio DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "Distinta di addebito",
    titleShort: "Distinta",
    description:
      "Prende tutte le fatture aperte dei clienti con mandato attivo, in scadenza entro la data di addebito. Controlla prima l'anteprima, poi disattivala per creare il file.",
    success: "Fatto",
    submit: "Calcola",
    download: "Scarica il file",
    copy: "Copia XML",
    copied: "Copiato",
    copyFailed: "Copia non riuscita",
    created: "Distinta {{number}} creata",
    previewTitle: "Anteprima: nessun file ancora creato",
    summary: "Fatture: {{count}}, {{total}}",
    errors: {
      tooEarly:
        "La banca vuole il file prima. La prima data di addebito possibile è il {{date}}.",
      noCreditorId: "Inserisci prima il tuo identificativo creditore SEPA.",
      noCompanyIban:
        "L'IBAN o il BIC aziendale nelle impostazioni di pagamento manca o è errato.",
      nothingToCollect: "Il {{date}} non c'è niente da addebitare.",
      notFound: "Questa distinta non esiste.",
    },
    create: "Crea distinta",
    uploadHint:
      "Scaricalo e caricalo nell’home banking. Fino ad allora non si muove denaro.",
    nothing: "Nessuna fattura incassabile in questo giorno",
    nothingHint:
      "Il cliente deve avere un mandato attivo e la fattura deve essere scaduta alla data di addebito.",
    leftOut: "Escluse: {{count}}",
    intro:
      "Scegli il giorno e le fatture. La distinta va alla tua banca, che incassa dai conti dei clienti.",
    loaded: "Distinta caricata",
    recordDescription:
      "Una distinta con le sue fatture. Scaricala per la banca e registra gli insoluti.",
    uploadTitle: "Questo file va alla tua banca",
    moneyReceived: "Denaro ricevuto",
  },
  returned: {
    title: "Addebito insoluto",
    titleShort: "Insoluto",
    description:
      "La banca ha respinto un addebito. Scegli la causale dell’estratto conto.",
    success: "Insoluto registrato",
    submit: "Registra insoluto",
    done: "Insoluto per {{invoice}} registrato",
    mandateRevoked:
      "Il mandato è stato revocato: chiedi al cliente nuove coordinate bancarie.",
    invoiceOpenAgain: "La fattura può entrare nella prossima distinta.",
    revokeReason: "Respinto dalla banca ({{code}})",
    errors: {
      notFound: "Questa riga della distinta non esiste.",
      alreadyReturned: "Questo addebito è già segnato come insoluto.",
    },
    question: "Che cosa dice la banca?",
    endsMandate:
      "Questa causale chiude il mandato. Il cliente deve firmarne uno nuovo.",
    pickTitle: "Quale fattura è tornata insoluta?",
    pickHint:
      "Apri la distinta e premi «Segna come insoluto» accanto alla fattura.",
    stillPaid:
      "La fattura risulta ancora pagata. Annulla lì il pagamento, poi si potrà incassare di nuovo.",
    reasons: {
      am04: "Fondi insufficienti",
      md06: "Il cliente ha chiesto il rimborso",
      ms02: "Il cliente ha rifiutato l’addebito",
      ac04: "Conto chiuso",
      md01: "Nessun mandato valido",
      ac01: "IBAN errato",
      ac06: "Conto bloccato",
      ac13: "Conto privato, non ammesso per il B2B",
      md07: "Intestatario deceduto",
      ms03: "La banca non indica il motivo",
      sl01: "La banca del cliente blocca i tuoi addebiti",
    },
  },
  fields: {
    companyId: "Azienda",
    collectionDate: "Data di addebito",
    collectionDateHint:
      "Giorno in cui viene addebitato l'importo (AAAA-MM-GG). Vuoto significa il primo giorno possibile.",
    datePlaceholder: "2026-12-31",
    rules: "Regole",
    creditorId: "ID creditore",
    creditorIdHint:
      "Codice paese, cifre di controllo, codice attività e identificativo nazionale.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Incassa su",
    candidates: "Fatture per questa data",
    collections: "Distinte",
    items: "Fatture addebitate",
    action: "Azione",
    mandateId: "Mandato",
    mandateIdHint: "Vuoto crea un nuovo mandato.",
    partnerId: "Cliente",
    partnerIdHint: "Il contatto che ha firmato il mandato.",
    scheme: "Schema",
    schemeHint:
      "CORE vale per tutti. B2B solo per aziende, senza diritto di rimborso.",
    reference: "Riferimento mandato",
    referenceHint: "Stampato sul modulo firmato. Vuoto ne crea uno.",
    signedOn: "Firmato il",
    signedOnHint: "Data sul modulo firmato (AAAA-MM-GG). Vuoto significa oggi.",
    iban: "IBAN",
    ibanHint: "Vuoto prende l'IBAN dal contatto del cliente.",
    bic: "BIC",
    debtorName: "Intestatario del conto",
    debtorNameHint: "Vuoto prende il nome del cliente.",
    revokeReason: "Motivo",
    note: "Nota",
    mandate: "Mandato",
    excludeInvoices: "Escludi",
    excludeInvoicesHint: "Numeri di fattura da escludere, separati da virgole.",
    preview: "Solo anteprima",
    previewHint: "Mostra le fatture senza creare il file.",
    collectionNumber: "Distinta",
    total: "Totale",
    itemCount: "Fatture",
    included: "Nel file",
    skipped: "Escluse",
    fileName: "File",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Riga della distinta",
    itemIdHint: "La fattura addebitata che la banca ha respinto.",
    reasonCode: "Codice causale",
    reasonCodeHint:
      "Quattro caratteri dell’estratto conto, se riporta un’altra causale.",
    reasonCodePlaceholder: "AM04",
    status: "Stato",
    invoiceNumber: "Fattura",
    dueDate: "Scadenza",
    amount: "Importo",
    mandateRevoked: "Mandato revocato",
    lastCollection: "Ultimo addebito",
    sequence: "Tipo di addebito",
    createdAt: "Creata il",
    currency: "Valuta",
    returnedCount: "Insoluti",
    revokedOn: "Revocato il",
    withReturns: "Con insoluti",
    withReturnsHint: "Solo le distinte da cui la banca ha respinto qualcosa.",
    collectionIdHint: "La distinta che contiene la fattura.",
    invoicePaid: "Fattura pagata",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Errore di rete",
      description: "Server non raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per continuare.",
    },
    forbidden: {
      title: "Nessun accesso",
      description:
        "Per gli addebiti diretti ti servono i permessi di contabile, amministratore o titolare in questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questa azienda non esiste.",
    },
    server: {
      title: "Qualcosa è andato storto",
      description: "Non è stato salvato nulla. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "È successo qualcosa di imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non ancora salvate.",
    },
    conflict: {
      title: "Ora non è possibile",
      description: "Il record è cambiato. Ricarica e riprova.",
    },
    notAvailable:
      "L'addebito diretto SEPA non è disponibile per aziende in {{country}}. Serve un'azienda in un paese SEPA e fatture in euro.",
    noCountry:
      "Questa azienda non ha ancora un paese. Inseriscilo nei dati aziendali: l'addebito diretto funziona in tutti i paesi SEPA.",
  },
  mandates: {
    title: "Mandati",
    description:
      "I clienti che ti autorizzano ad addebitare il loro conto, e se l’autorizzazione vale ancora.",
    success: "Mandati caricati",
    empty: "Ancora nessun mandato",
    emptyHint:
      "Fai firmare al cliente il modulo di mandato, poi inserisci qui data e IBAN.",
  },
};
