import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    bill: "fatturazione",
    ap: "contabilità-pagabile",
  },
  post: {
    title: "Nuova fattura fornitore",
    titleShort: "Nuova fattura fornitore",
    description:
      "Allega il documento, scegli il fornitore e controlla il totale.",
    form: {
      title: "Nuova fattura fornitore",
      description: "Inserisci i dettagli della fattura che hai ricevuto",
    },
    errors: {
      purchaseOrder:
        "L'ordine appartiene a un'altra azienda, fornitore o valuta, oppure non è ancora confermato.",
      purchaseOrderLine:
        "Una riga della fattura rimanda a una riga di un altro ordine.",
      vendor: "Scegli un fornitore attivo di questa azienda.",
      supplier: "Inserisci un nome o scegli un fornitore.",
      dates: "Inserisci date di fattura e scadenza valide.",
      amounts:
        "Controlla le righe e mantieni il totale entro il limite consentito.",
      expenseAccount: "Scegli un conto di costo attivo di questa azienda.",

      validation: {
        title: "Errore di convalida",
        description: "Controlla tutti i campi e riprova",
      },
      unauthorized: {
        title: "Accedi per continuare",
        description: "Accedi per creare fatture",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Servono i permessi di contabile o amministratore",
      },
      conflict: {
        title: "Conflitto",
        description:
          "Esiste già una fattura con questo fornitore e numero. Controllala prima di crearne un’altra.",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile creare la fattura. Riprova.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione e riprova",
      },
      notFound: { title: "Non trovato", description: "Risorsa non trovata" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Fattura creata",
      description: "Fattura fornitore registrata",
    },
    widget: {
      more: "Altro",
      original: "File della fattura (facoltativo)",
      chooseOriginal: "Scegli un file o una foto",
      replaceOriginal: "Scegli un altro file",
      viewOriginal: "Vedi il file della fattura",
      originalHint:
        "Trascina un PDF, XML, JPG o PNG fino a {{size}} MB oppure compila la fattura qui sotto.",
      originalError:
        "Scegli un PDF, XML, JPG o PNG fino a {{size}} MB con un nome valido.",
      removeOriginal: "Rimuovi file",
      originalNumber:
        "Inserisci il numero di fattura per salvare il file insieme alla fattura.",
      linePlaceholder: "Cosa hai comprato?",
      supplierMissing: "Scegli chi ti ha mandato questa fattura.",
      supplier: "Fornitore",
      dates: "Date e valuta",
      items: "Righe fattura",
      itemsDescription:
        "Righe facoltative. Inserisci l’aliquota IVA come decimale da 0 a 1.",
      itemsHint: "Aggiungi i beni o servizi fatturati.",
      item: "Descrizione",
      quantity: "Quantità",
      unitPrice: "Prezzo per unità senza imposte",
      category: "A cosa serviva questa spesa?",
      categoryPlaceholder: "Scegli una categoria (facoltativo)",
      manualTaxRate: "Altra aliquota",
      taxRate: "IVA %",
      lineTotal: "Totale riga",
      addItem: "Aggiungi riga",
      removeItem: "Rimuovi riga",
      supplierTotalReview:
        "Confronta questo totale con la fattura del fornitore. Se non coincide, verifica il documento originale prima di salvare.",
      summary: "Riepilogo fattura",
      net: "Imponibile",
      tax: "IVA",
      total: "Totale",
      chooseVendor: "Scegli fornitore",
      vendorSource: "Dall’elenco dei fornitori",
      terms: "Applica la scadenza del fornitore",
      manualVendor: "Inserisci il fornitore manualmente",
      selectCompanyFirst: "Scegli prima un’azienda.",

      back: "Indietro",
      submit: "Salva bozza",
      viewButton: "Apri fattura",
      addAnotherButton: "Aggiungi un’altra",
    },
    response: {
      id: "ID fattura",
      companyId: "ID azienda",
      supplierName: "Fornitore",
      billNumber: "Numero della fattura",
      billDate: "Data fattura",
      dueDate: "Data di scadenza",
      currency: "Valuta",
      subtotal: "Imponibile",
      taxAmount: "Imposte",
      total: "Totale",
      status: "Stato",
      createdAt: "Creato",
      updatedAt: "Aggiornato",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Bozza",
      RECEIVED: "Ricevuta",
      APPROVED: "Approvata",
      PAID: "Pagata",
      DISPUTED: "Disputato",
      VOIDED: "Annullata",
    },
  },
  companyId: {
    label: "Azienda",
    description: "Azienda che riceve la fattura",
    placeholder: "UUID azienda",
  },
  purchaseOrderId: {
    label: "Ordine di acquisto",
    description:
      "Collega la fattura a un ordine per verificarla rispetto alla merce ricevuta.",
  },
  vendorId: {
    label: "Scegli fornitore",
    description: "Dall’elenco dei fornitori",
  },
  supplierName: {
    label: "Nome del fornitore",
    description: "Nome del fornitore che ha inviato questa fattura",
    placeholder: "Acme GmbH",
  },
  supplierVatNumber: {
    label: "Partita IVA del fornitore",
    description: "Partita IVA o codice fiscale del fornitore",
    placeholder: "DE123456789",
  },
  billNumber: {
    label: "Numero della fattura",
    description: "Numero riportato sulla fattura del fornitore",
    placeholder: "INV-2024-001",
  },
  billDate: {
    label: "Data fattura",
    description: "Data di emissione della fattura",
    placeholder: "Scegli la data della fattura",
  },
  dueDate: {
    label: "Data di scadenza",
    description: "Termine per il pagamento",
    placeholder: "Scegli data",
  },
  currency: {
    code: "{{code}}",
    label: "Valuta",
    description: "Bilancio",
    placeholder: "EUR",
  },
  notes: {
    label: "Osservazioni",
    description: "Note interne su questa fattura",
    placeholder: "Note opzionali",
  },
};
