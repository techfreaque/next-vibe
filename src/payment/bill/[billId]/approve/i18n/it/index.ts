import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  vatReview: {
    action: "Verifica IVA del fornitore",
    useSupplierVat: "Usa l’IVA addebitata dal fornitore",
    help: "Scegli l’IVA in fattura o il reverse charge calcolato sul pagamento bancario. La verifica non dà diritto a detrarre l’IVA.",
    reason: "Motivo del trattamento IVA",
    reasonRequired: "Indica il motivo del trattamento IVA.",
    unavailable:
      "Occorre una fattura con IVA collegata al pagamento bancario contabilizzato.",
    save: "Salva verifica IVA",
    saved: "Verifica IVA salvata.",
  },
  approvalIntent: "Azione sulla fattura",
  statusChanged:
    "Lo stato della fattura è cambiato. Riaprila e controlla lo stato attuale.",
  approveNow: "Approva subito",
  approveNowHelp:
    "Registra la bozza in un solo passaggio invece di annotare solo che è arrivata.",
  receiveOnly: "Segna solo come ricevuta",
  receiveBill: "Segna la fattura come ricevuta",
  supplierDocument: {
    confirmMissing: "Conferma che il documento del fornitore non è disponibile",
    confirmSeparate: "Conferma che si tratta di una spesa distinta",
    missingHelp:
      "Verifica il documento bancario. L’approvazione registra il costo lordo senza detrarre l’IVA.",
    required:
      "Collega il documento del fornitore o conferma che non è disponibile. L’approvazione basata sulla banca richiede il lordo verificato e nessuna registrazione IVA.",
    possibleDuplicate:
      "Una bozza bancaria o un documento del fornitore ha dati simili. Collega il documento o conferma che si tratta di una spesa distinta.",
  },
  threeWayMatch: {
    accept: "Accetta la differenza di prezzo rispetto all'ordine",
    acceptHelp:
      "Il prezzo in fattura si discosta di oltre il 2% dal prezzo dell'ordine. Verificalo prima con il fornitore.",
    foreignLine:
      "La riga \"{{line}}\" rimanda a una riga d'ordine di un'altra azienda o valuta.",
    quantity:
      'La riga "{{line}}" fattura più di quanto ricevuto e non ancora fatturato. Registra prima il ricevimento merce o riduci la quantità.',
    price:
      'La riga "{{line}}" si discosta di oltre il 2% dal prezzo dell\'ordine. Conferma la differenza di prezzo per approvare.',
    missingRate:
      "Manca il tasso di cambio della valuta della fattura alla sua data. Inserisci il tasso e approva di nuovo.",
    priceDifferenceLine: "Differenza di prezzo: {{line}}",
  },
  reverseCharge: {
    automatic:
      "Per questo fornitore si applica il reverse charge tedesco al 19%. Verifica la data e, se necessario, l’imponibile in EUR.",
    eurBase: "Base imponibile in EUR al cambio previsto dal § 16, comma 6 UStG",
    taxDate: "Data IVA ai sensi del § 13b se diversa dalla data della fattura",
    review:
      "Verifica il paese del fornitore. Se la fattura riporta imposte, inserisci la base imponibile e l’aliquota verificate.",
    title: "Inversione contabile (facoltativa)",
    base: "Imponibile nella valuta della fattura",
    rate: "Aliquota IVA (%)",
    help: "Per una fattura ricevuta da una piccola impresa tedesca, inserisci i due valori solo dopo aver verificato l’obbligo di inversione contabile. L’IVA viene registrata come costo e debito fiscale.",
    invalid:
      "Indica base e aliquota confermate per una fattura ricevuta nel regime tedesco delle piccole imprese.",
    cost: "IVA indetraibile da inversione contabile",
  },
  existingBooking: {
    title: "Pagamento già registrato",
    choice: "Pagamento bancario di questa fattura",
    choiceHelp:
      "Più pagamenti già registrati corrispondono a questa fattura. Scegli quello giusto.",
    chooseRequired:
      "Corrispondono più pagamenti registrati. Scegline uno e approva di nuovo.",
    choiceUnavailable:
      "Quel pagamento non corrisponde più alla fattura. Ricarica la fattura e scegli di nuovo.",
    onApproval:
      "Pagata il {{date}} ({{amount}}) e già registrata dalla banca. Approvando, la fattura diventa il giustificativo di quella registrazione. Nulla viene registrato due volte.",
    linkedResult:
      "Fattura collegata al pagamento del {{date}} ({{amount}}). Nessuna nuova registrazione.",
    pick: "{{date}} · {{amount}} · {{counterparty}}",
  },
  tags: {
    payment: "pagamento",
    bill: "fatturazione",
    ap: "contabilità-pagabile",
  },
  enums: {
    billSettlement: {
      LEDGER: "Registrata come fattura fornitore",
      EXISTING_BOOKING: "Collegata alla registrazione bancaria",
    },
    billStatus: {
      DRAFT: "Bozza",
      RECEIVED: "Ricevuta",
      APPROVED: "Approvata",
      PAID: "Pagata",
      DISPUTED: "Disputato",
      VOIDED: "Annullata",
    },
  },
  post: {
    title: "Approva fattura",
    titleShort: "Approva fattura",
    description:
      "Controlla la fattura del fornitore e approvala per il pagamento.",
    billId: {
      label: "ID fattura",
      description: "Fattura da approvare",
    },
    errors: {
      existingPosting:
        "Riconcilia la scrittura esistente prima di approvare la fattura.",
      lineTotalsReview:
        "Le righe non coincidono con il netto, l’IVA o il lordo registrati. Verifica la fattura originale del fornitore prima di approvarla.",
      billLines:
        "Aggiungi righe con un totale positivo e usa conti di costo attivi di questa azienda.",
      posting:
        "Controlla gli importi, la valuta aziendale, il periodo contabile e i conti di registrazione.",
      validation: {
        title: "Errore di convalida",
        description: "ID fattura non valido",
      },
      unauthorized: {
        title: "Accedi per continuare",
        description: "Accedi per approvare le fatture",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Servono i permessi di contabile o amministratore",
      },
      conflict: {
        title: "Già approvata",
        description: "La fattura è già stata approvata o pagata",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile approvare la fattura",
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
      title: "Fattura approvata",
      description: "Lo stato della fattura è stato aggiornato",
    },
    response: {
      status: "Nuovo stato",
      journalEntryId: "ID registrazione contabile",
    },
    widget: {
      back: "Indietro",
      submit: "Approva fattura",
      confirmTitle: "Approvare questa fattura?",
      confirmDescription:
        "La fattura viene registrata come costo ed è poi pronta da pagare. Non viene inviato denaro.",
      confirmButton: "Sì, approva",
      cancelButton: "Annulla",
      approved: "Stato della fattura aggiornato",
    },
  },
};
