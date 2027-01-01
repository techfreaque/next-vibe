import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    bill: "fattura-fornitore",
    ap: "debiti-verso-fornitori",
  },
  get: {
    title: "Dettagli della fattura",
    titleShort: "Dettagli della fattura",
    description: "Consulta una fattura fornitore con tutte le sue righe.",
    billId: {
      label: "ID fattura",
      description: "Fattura da consultare",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "ID fattura non valido",
      },
      unauthorized: {
        title: "Accedi per continuare",
        description: "Accedi per vedere le fatture dei fornitori",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non fai parte di questa azienda",
      },
      conflict: { title: "Conflitto", description: "Conflitto tra i dati" },
      server: {
        title: "Errore del server",
        description: "Impossibile caricare la fattura",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione",
      },
      notFound: {
        title: "Fattura non trovata",
        description: "Questa fattura non esiste",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Fattura caricata",
      description: "Dati della fattura caricati",
    },
    response: {
      id: "ID",
      companyId: "ID azienda",
      supplierName: "Fornitore",
      supplierVatNumber: "Partita IVA del fornitore",
      billNumber: "Numero della fattura",
      billDate: "Data fattura",
      dueDate: "Data di scadenza",
      currency: "Valuta",
      subtotal: "Imponibile",
      taxAmount: "Imposte",
      total: "Totale",
      status: "Stato",
      notes: "Osservazioni",
      journalEntryId: "Registrazione contabile",
      paidAt: "Data del pagamento",
      amountPaid: "Importo pagato",
      amountCredited: "Credito utilizzato",
      costSummary: "Costo dopo l’accredito",
      creditNotes: "Note di credito del fornitore",
      openAmount: "Da pagare",
      createdAt: "Creato",
      updatedAt: "Aggiornato",
      lines: "Righe",
      lineId: "ID riga",
      lineDescription: "Descrizione",
      expenseCategory: "Categoria di spesa",
      quantity: "Q.tà",
      unitPrice: "Prezzo unitario",
      expectedVendorTierUnitPrice:
        "Prezzo unitario della fascia fornitore in vigore",
      taxRate: "Aliquota",
      lineTaxAmount: "Imposte",
      lineTotal: "Totale",
    },
  },
  enums: {
    existingBooking: {
      LINKED: "Giustificativo di un pagamento registrato",
      ON_APPROVAL: "Pagamento già registrato",
      CHOOSE: "Scegli il pagamento",
    },
    billStatus: {
      DRAFT: "Bozza",
      RECEIVED: "Ricevuta",
      APPROVED: "Approvata",
      PAID: "Pagata",
      DISPUTED: "Contestata",
      VOIDED: "Annullata",
    },
  },
  widget: {
    actualCost: "Costo dopo le note di credito",
    creditNext:
      "Il pagamento è registrato. Se il fornitore ti ha inviato una nota di credito, registrala qui.",
    costBreakdown:
      "Fattura {{original}} · Pagato {{paid}} · Rimborsato {{refunded}}",
    creditedAmount: "{{amount}} scalati da questa fattura",
    refundedAmount: "{{amount}} rimborsati",
    supplierOpen: "Da pagare a questo fornitore",
    supplierOwedTotal: "In totale devi ancora {{amount}} a questo fornitore.",
    showSupplierOpen: "Mostra fatture aperte",
    paymentOn: "Pagamento del {{date}}",
    approveNext: "Una volta approvata, si può pagare.",
    draftNext:
      "La bozza è salvata. Confrontala con la fattura originale e approvala.",
    stillOpen: "Restano {{amount}} da pagare.",
    overdueSince: "{{amount}} scaduti dal {{date}}.",
    stillOpenDue: "Restano {{amount}} da pagare, scadenza {{date}}.",
    existingBooking: {
      linked:
        "Pagata il {{date}} ({{amount}}). Quel pagamento era già registrato e la fattura ne è il giustificativo. Nulla è stato registrato due volte.",
      onApproval:
        "Pagata il {{date}} ({{amount}}) e già registrata dalla banca. Approvando, la fattura si collega a quella registrazione invece di essere registrata di nuovo.",
      choose:
        "Corrispondono più pagamenti registrati, il più vicino il {{date}} ({{amount}}). Scegli quello giusto in fase di approvazione.",
      journal: "Registrazione: {{numbers}}",
    },
    vendorTierDifference:
      "Il prezzo unitario in fattura ({{bill}}) differisce dal prezzo della fascia fornitore in vigore ({{tier}}).",
    lineReviewRequired:
      "Il totale delle righe non coincide con l’importo registrato. Verifica la fattura originale prima di modificarla o approvarla.",
    removeAction: "Rimuovi",
    removeLine: "Rimuovi {{description}}",
    grossTotal: "Totale lordo",
    taxPending:
      "L’imposta del fornitore è da confermare. Verifica l’importo sul documento prima di registrare la ricezione o contabilizzare la fattura.",
    confirmSupplierTax: "Conferma l’imposta del fornitore",
    bankDocumentMissing:
      "Documento del fornitore in attesa. Collegalo qui o conferma il costo lordo dal documento bancario al momento dell’approvazione.",
    bankDocumentTaxReview:
      "Documento del fornitore collegato dopo la contabilizzazione. Esamina separatamente eventuali riclassificazioni fiscali o contabili. La registrazione iniziale rimane invariata.",
    linkBankDocument: "Collega il documento del fornitore",
    inputVat: "Detrazione IVA",
    taxIncludedCost: "IVA inclusa nel costo",
    reverseCharge: "IVA a debito per inversione contabile",

    back: "Indietro",
    submit: "Cerca fattura",
    billNumber: "Fattura",
    supplier: "Fornitore",
    overdue: "Scaduta",
    billDate: "Data fattura",
    dueDate: "Scadenza",
    paidAt: "Pagata",
    journalEntry: "Registrazione contabile",
    lineItems: "Righe",
    description: "Descrizione",
    qty: "Q.tà",
    unitPrice: "Prezzo unitario",
    tax: "Imposte",
    total: "Totale",
    subtotal: "Imponibile",
    approveBill: "Approva fattura",
    payBill: "Registra pagamento",
    addLine: "Aggiungi riga",
    accountingEvidence: "Registrazioni contabili",
    approvalJournal: "Registrazione della fattura",
    settlementJournal: "Registrazione del pagamento",
    payments: "Pagamenti",
    reversePayment: "Annulla il pagamento",
    paymentReversed: "Annullato",
    applyAdvance: "Applica anticipo",
    voidBill: "Annulla fattura",
    approveConfirmTitle: "Vuoi approvare questa fattura?",
    approveConfirmDescription:
      "La fattura cambia stato. Con l'approvazione viene registrata una scrittura contabile. L'operazione è definitiva.",
    approveConfirmProceed: "Sì, approva",
    approveConfirmCancel: "Annulla",
    status: {
      draft: "Bozza",
      received: "Ricevuta",
      approved: "Approvata",
      paid: "Pagata",
      disputed: "Contestata",
      voided: "Annullata",
    },
  },
};
