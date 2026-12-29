import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Carica fattura fornitore",
  titleShort: "Carica fattura",
  description:
    "Scegli un PDF o una foto della fattura. Controlla i dati prima di salvare la bozza.",
  tags: {
    finance: "finanza",
    suppliers: "fornitori",
  },
  success: {
    title: "Fattura letta",
    description: "Controlla i campi e il pagamento abbinato.",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda che ha ricevuto la fattura.",
    },
    vendorId: {
      label: "Fornitore",
      description: "Il fornitore che ha emesso la fattura.",
    },
    file: {
      label: "File della fattura",
      description:
        "PDF, JPG o PNG. I PDF con testo possono compilare alcuni campi. Per le foto, inserisci i dati a mano.",
    },
    filename: {
      label: "Nome file",
      description: "Nome con cui viene archiviato l'originale.",
    },
    debitAccountId: {
      label: "Registra sul conto",
      description:
        "Scegli il conto di costo per la fattura o il conto del credito prepagato per una ricarica. Se lasci il campo vuoto, viene usato il conto associato al mittente delle email del fornitore.",
    },
    dryRun: {
      label: "Solo anteprima",
      description:
        "Mostra la lettura e il pagamento abbinato senza salvare la fattura.",
    },
    reference: {
      label: "Numero fattura",
      description: "Correggilo se la lettura è sbagliata.",
    },
    date: {
      label: "Data fattura",
      description: "La data stampata sulla fattura.",
    },
    currency: {
      label: "Valuta",
      description: "Valuta della fattura.",
    },
    grossAmount: {
      label: "Totale con IVA",
      description:
        "Importo fatturato con imposte, con il punto per i decimali, ad es. 122.00.",
    },
    taxAmount: {
      label: "Imposta",
      description: "Imposta indicata in fattura. 0 se non c'è.",
    },
    bankDraftBillId: {
      label: "Pagamento già registrato",
      description:
        "Una fattura creata dal pagamento bancario che attende ancora questo documento.",
    },
  },
  response: {
    extracted: "Letto dal PDF",
    outcome: "Esito",
    issue: "Problema di lettura",
    missing: "Manca ancora",
    billId: "Fattura",
    archivedOriginalId: "Originale archiviato",
    bankMatches: "Pagamenti bancari abbinabili",
  },
  enums: {
    outcome: {
      preview: "Anteprima",
      created: "Bozza salvata",
      linked: "Collegata al pagamento",
      existing: "Già registrata",
      needsFields: "Dati mancanti",
    },
    issue: {
      missingFields: "Non tutto è leggibile. Completa il resto.",
      conflictingDocuments:
        "Il PDF contiene importi in contrasto o più documenti.",
      unreadable:
        "Inserisci o controlla i dati confrontandoli con l’originale.",
      incomplete: "Il PDF ha più di cinque pagine. Controlla gli importi.",
    },
    missing: {
      reference: "Numero fattura",
      date: "Data fattura",
      currency: "Valuta",
      grossAmount: "Totale",
      taxAmount: "Imposta",
      debitAccountId: "Conto",
    },
    matchKind: {
      exact: "Stesso importo",
      fx: "Stesso importo dopo il cambio",
      bankDraft: "Registrato dalla banca, attende questa fattura",
    },
  },
  widget: {
    dropHint:
      "Trascina qui un PDF, JPG o PNG. Dai PDF con testo si ricavano date e importi. Se carichi una foto, inserisci i dati a mano.",
    otherFile: "Scegli un altro file",
    choose: "Scegli la fattura",
    submitPreview: "Leggi la fattura",
    submitSave: "Salva bozza",
    noMatches:
      "Nessun pagamento bancario da riconciliare per questo fornitore corrisponde a importo e data.",
    openBill: "Apri fattura fornitore",
    openBankLine: "Riconcilia pagamento",
    daysAfter: "{{days}} giorni dopo la fattura",
    daysBefore: "{{days}} giorni prima della fattura",
    sameDay: "Il giorno della fattura",
    back: "Indietro",
    missingHint: "Completa i campi mancanti e leggi di nuovo.",
    readTitle: "Cosa dice la fattura",
    paymentTitle: "Pagamento bancario",
  },
  errors: {
    validation: {
      title: "Controlla la fattura",
      description: "Manca un campo o non è valido.",
    },
    network: {
      title: "Problema di connessione",
      description: "Il server non risponde. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per caricare fatture fornitori.",
    },
    forbidden: {
      title: "Nessun accesso",
      description: "Devi poter gestire i documenti di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Fornitore, conto o fattura non esistono in questa azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile elaborare la fattura. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla prima le modifiche.",
    },
    conflict: {
      title: "Possibile fattura duplicata",
      description:
        "Esiste già una fattura con questo numero e importi diversi, oppure un pagamento bancario la attende. Scegli quel pagamento.",
    },
    notPdf: "Scegli un PDF, JPG o PNG della fattura.",
    tooLarge: "Il PDF supera i 2 MB.",
    vendorNotFound:
      "Questo fornitore non esiste o appartiene a un'altra azienda.",
    accountUnusable:
      "Scegli un conto di costo attivo oppure, per le ricariche, un conto del credito prepagato.",
  },
  billDescription: "Fattura fornitore caricata in PDF",
};
